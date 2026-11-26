#!/usr/bin/env bash
# Regenerate docs/reference API inventory (frontend + backend) and optionally --check drift.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
CHECK=0
if [[ "${1:-}" == "--check" ]]; then
  CHECK=1
fi

if [[ ! -d "$ROOT/frontend/node_modules/typescript" ]]; then
  echo "error: TypeScript not found at frontend/node_modules/typescript" >&2
  exit 1
fi

if [[ "$CHECK" -eq 1 ]]; then
  node "$ROOT/scripts/docs/generate-frontend-api.mjs" --check
  python3 "$ROOT/scripts/docs/generate-backend-api.py" --check
  echo "OK docs/reference MANIFEST check"
  exit 0
fi

node "$ROOT/scripts/docs/generate-frontend-api.mjs"
python3 "$ROOT/scripts/docs/generate-backend-api.py"

python3 - "$ROOT" <<'PY'
import json, sys
from datetime import datetime, timezone
from pathlib import Path
root = Path(sys.argv[1])
manifest = root / "docs/reference/MANIFEST.json"
data = json.loads(manifest.read_text())
data["generatedAt"] = datetime.now(timezone.utc).isoformat()
manifest.write_text(json.dumps(data, indent=2) + "\n")
print(f"MANIFEST: {len(data.get('files', []))} files @ {data['generatedAt']}")
PY

echo "Done. See docs/reference/README.md"
