#!/usr/bin/env python3
"""Download the official Comprehensive Rules TXT and refresh the local JSON snapshot.

Authority: Wizards of the Coast (https://magic.wizards.com/en/rules).
Acquisition: UTF-8 TXT of the current document via Academy Ruins
(https://api.academyruins.com/file/cr), which normalizes the official text.

Usage (from the backend directory):

    python scripts/refresh_comprehensive_rules.py

This script is offline relative to the request path: FastAPI only reads the
generated snapshot under app/data/comprehensive_rules/.
"""

from __future__ import annotations

import sys
from pathlib import Path

import httpx

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.services.comprehensive_rules.parser import parse_comprehensive_rules_txt

CR_TXT_URL = "https://api.academyruins.com/file/cr"
DATA_DIR = BACKEND_ROOT / "app" / "data" / "comprehensive_rules"
TXT_PATH = DATA_DIR / "latest.txt"
JSON_PATH = DATA_DIR / "latest.json"
USER_AGENT = "edh-builder/0.1"


def main() -> int:
    DATA_DIR.mkdir(parents=True, exist_ok=True)

    print(f"Downloading Comprehensive Rules TXT from {CR_TXT_URL} ...")
    response = httpx.get(
        CR_TXT_URL,
        headers={"User-Agent": USER_AGENT, "Accept": "text/plain"},
        timeout=60.0,
        follow_redirects=True,
    )
    response.raise_for_status()
    text = response.text
    if "These rules are effective as of" not in text:
        raise RuntimeError("Downloaded file does not look like the Comprehensive Rules TXT")

    TXT_PATH.write_text(text, encoding="utf-8")
    print(f"Wrote {TXT_PATH}")

    document = parse_comprehensive_rules_txt(text)
    JSON_PATH.write_text(
        document.model_dump_json(indent=2),
        encoding="utf-8",
    )
    print(
        f"Wrote {JSON_PATH} "
        f"(version={document.metadata.version}, "
        f"rules={document.metadata.rule_count}, "
        f"sections={document.metadata.section_count})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
