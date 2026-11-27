#!/usr/bin/env python3
"""Build the versioned Comprehensive Rules reference graph from latest.json.

Usage (from the backend directory):

    python scripts/build_rules_graph.py
"""

from __future__ import annotations

import sys
from pathlib import Path

BACKEND_ROOT = Path(__file__).resolve().parents[1]
if str(BACKEND_ROOT) not in sys.path:
    sys.path.insert(0, str(BACKEND_ROOT))

from app.services.comprehensive_rules.rules_graph import (  # noqa: E402
    DEFAULT_GRAPH_PATH,
    write_rules_graph,
)


def main() -> int:
    path = write_rules_graph(DEFAULT_GRAPH_PATH)
    print(f"Wrote rules graph → {path}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
