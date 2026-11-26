#!/usr/bin/env python3
"""Generate docs/reference/backend/** from production Python under backend/app/."""

from __future__ import annotations

import argparse
import ast
import hashlib
import json
import sys
from datetime import datetime, timezone
from pathlib import Path

REPO_ROOT = Path(__file__).resolve().parents[2]
APP_ROOT = REPO_ROOT / "backend" / "app"
OUT_ROOT = REPO_ROOT / "docs" / "reference" / "backend"
MANIFEST_PATH = REPO_ROOT / "docs" / "reference" / "MANIFEST.json"


def sha256_file(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def rel_posix(path: Path) -> str:
    return path.resolve().relative_to(REPO_ROOT).as_posix()


def unparse(node: ast.AST | None) -> str:
    if node is None:
        return "None"
    try:
        return ast.unparse(node)
    except Exception:
        return type(node).__name__


def decorator_texts(deco_list: list[ast.expr]) -> list[str]:
    return [unparse(d) for d in deco_list]


def is_route_decorator(deco: str) -> bool:
    d = deco.replace(" ", "")
    verbs = (".get(", ".post(", ".put(", ".delete(", ".patch(", ".options(", ".head(", ".api_route(", ".websocket(")
    return any(v in d for v in verbs)


def is_mcp_tool(deco: str) -> bool:
    d = deco.replace(" ", "")
    return "mcp.tool" in d or d.startswith("tool(")


def params_of(args: ast.arguments) -> list[dict]:
    params: list[dict] = []

    def add(arg: ast.arg, optional: bool, default: str | None, prefix: str = "") -> None:
        note_parts: list[str] = []
        if optional:
            note_parts.append("optional")
        if default is not None:
            note_parts.append(f"default={default}")
        params.append(
            {
                "name": f"{prefix}{arg.arg}",
                "typeStr": unparse(arg.annotation) if arg.annotation else "Any",
                "note": " ".join(note_parts),
            }
        )

    all_pos = list(args.posonlyargs) + list(args.args)
    defaults = list(args.defaults)
    offset = len(all_pos) - len(defaults)
    for i, arg in enumerate(all_pos):
        if i >= offset:
            add(arg, True, unparse(defaults[i - offset]))
        else:
            add(arg, False, None)
    if args.vararg:
        add(args.vararg, True, None, prefix="*")
    for arg, default in zip(args.kwonlyargs, args.kw_defaults):
        add(arg, True, unparse(default) if default else None)
    if args.kwarg:
        add(args.kwarg, True, None, prefix="**")
    return params


def calls_in(node: ast.AST) -> list[str]:
    found: set[str] = set()

    class V(ast.NodeVisitor):
        def visit_Call(self, n: ast.Call) -> None:
            found.add(unparse(n.func) + "()")
            self.generic_visit(n)

    V().visit(node)
    return sorted(found)


def extract_module(path: Path) -> list[dict]:
    source = path.read_text(encoding="utf-8")
    tree = ast.parse(source, filename=str(path))
    symbols: list[dict] = []
    class_stack: list[str] = []

    def add_function(node: ast.AsyncFunctionDef | ast.FunctionDef, kind: str) -> None:
        parent = class_stack[-1] if class_stack else None
        decos = decorator_texts(node.decorator_list)
        exported = parent is None and not node.name.startswith("_")
        symbols.append(
            {
                "name": node.name,
                "kind": kind,
                "line": getattr(node, "lineno", 1),
                "exported": exported,
                "visibility": "private" if node.name.startswith("_") else "public",
                "parameters": params_of(node.args),
                "returns": unparse(node.returns) if node.returns else "None",
                "calls": calls_in(node),
                "decorators": decos,
                "parentClass": parent,
                "routes": [d for d in decos if is_route_decorator(d)],
                "mcpTools": [d for d in decos if is_mcp_tool(d)],
            }
        )

    def walk(nodes: list[ast.stmt]) -> None:
        for node in nodes:
            if isinstance(node, ast.ClassDef):
                symbols.append(
                    {
                        "name": node.name,
                        "kind": "class",
                        "line": getattr(node, "lineno", 1),
                        "exported": not node.name.startswith("_"),
                        "visibility": "private" if node.name.startswith("_") else "public",
                        "parameters": [],
                        "returns": "—",
                        "calls": [],
                        "decorators": decorator_texts(node.decorator_list),
                        "parentClass": class_stack[-1] if class_stack else None,
                        "routes": [],
                        "mcpTools": [],
                    }
                )
                class_stack.append(node.name)
                walk(node.body)
                class_stack.pop()
            elif isinstance(node, ast.FunctionDef):
                kind = "method" if class_stack else "function"
                add_function(node, kind)
                # Nested defs inside function body
                nested_parent = class_stack[:]
                class_stack.clear()
                walk(
                    [
                        s
                        for s in node.body
                        if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))
                    ]
                )
                class_stack.extend(nested_parent)
            elif isinstance(node, ast.AsyncFunctionDef):
                kind = "method" if class_stack else "function"
                add_function(node, kind)
                nested_parent = class_stack[:]
                class_stack.clear()
                walk(
                    [
                        s
                        for s in node.body
                        if isinstance(s, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef))
                    ]
                )
                class_stack.extend(nested_parent)
            elif isinstance(node, ast.Assign):
                if isinstance(node.value, ast.Lambda) and len(node.targets) == 1:
                    target = node.targets[0]
                    if isinstance(target, ast.Name):
                        symbols.append(
                            {
                                "name": target.id,
                                "kind": "const-fn",
                                "line": getattr(node, "lineno", 1),
                                "exported": not target.id.startswith("_"),
                                "visibility": "public",
                                "parameters": [],
                                "returns": "unknown",
                                "calls": [],
                                "decorators": [],
                                "parentClass": None,
                                "routes": [],
                                "mcpTools": [],
                            }
                        )

    walk(tree.body)
    return symbols


def build_reverse(symbols: list[dict]) -> dict[str, list[str]]:
    called_by: dict[str, list[str]] = {}
    for sym in symbols:
        caller = (
            f"{sym['parentClass']}.{sym['name']}" if sym.get("parentClass") else sym["name"]
        )
        for call in sym.get("calls", []):
            base = call[:-2] if call.endswith("()") else call
            base = base.split(".")[-1]
            called_by.setdefault(base, []).append(caller)
    return called_by


def render_symbol(sym: dict, repo_rel: str) -> str:
    title = f"{sym['parentClass']}.{sym['name']}" if sym.get("parentClass") else sym["name"]
    lines = [
        f"### `{title}`",
        f"- **Kind:** {sym['kind']}",
        f"- **File:** `{repo_rel}:{sym['line']}`",
        f"- **Export:** {'yes' if sym['exported'] else 'no'}",
        f"- **Visibility:** {sym['visibility']}",
    ]
    if sym.get("decorators"):
        lines.append("- **Decorators:** " + ", ".join(f"`{d}`" for d in sym["decorators"]))
    if sym.get("routes"):
        lines.append("- **HTTP routes:** " + ", ".join(f"`{d}`" for d in sym["routes"]))
    if sym.get("mcpTools"):
        lines.append("- **MCP tools:** " + ", ".join(f"`{d}`" for d in sym["mcpTools"]))
    if sym["kind"] in {"function", "method", "const-fn"} or sym.get("parameters"):
        if sym["parameters"]:
            lines.append("- **Parameters:**")
            for p in sym["parameters"]:
                note = f" — {p['note']}" if p.get("note") else ""
                lines.append(f"  - `{p['name']}`: `{p['typeStr']}`{note}")
        else:
            lines.append("- **Parameters:** *(none)*")
    if sym["kind"] != "class":
        lines.append(f"- **Returns:** `{sym['returns']}`")
    if sym.get("calls"):
        lines.append("- **Calls:** " + ", ".join(f"`{c}`" for c in sym["calls"]))
    elif sym["kind"] in {"function", "method"}:
        lines.append("- **Calls:** *(none in body)*")
    lines.append("- **Called by:** see module reverse index / flow diagrams")
    lines.append("")
    return "\n".join(lines)


def render_file(repo_rel: str, symbols: list[dict]) -> str:
    reverse = build_reverse(symbols)
    lines = [
        f"# `{repo_rel}`",
        "",
        f"Generated API reference. Symbols: **{len(symbols)}**.",
        "",
        "## Reverse call index (same-file)",
        "",
    ]
    if not reverse:
        lines.append("*(no intra-file calls recorded)*")
        lines.append("")
    else:
        for callee, callers in sorted(reverse.items()):
            uniq = sorted(set(callers))
            lines.append(f"- `{callee}` ← " + ", ".join(f"`{c}`" for c in uniq))
        lines.append("")
    lines.append("## Symbols")
    lines.append("")
    for sym in symbols:
        block = render_symbol(sym, repo_rel)
        callers = reverse.get(sym["name"])
        if callers:
            block = block.replace(
                "- **Called by:** see module reverse index / flow diagrams",
                "- **Called by:** " + ", ".join(f"`{c}`" for c in sorted(set(callers))),
            )
        lines.append(block)
    return "\n".join(lines)


def iter_py_files() -> list[Path]:
    return sorted(
        p for p in APP_ROOT.rglob("*.py") if "__pycache__" not in p.parts
    )


def load_manifest() -> dict:
    if MANIFEST_PATH.exists():
        return json.loads(MANIFEST_PATH.read_text(encoding="utf-8"))
    return {"generatedAt": None, "files": []}


def save_manifest(backend_entries: list[dict]) -> None:
    existing = load_manifest()
    kept = [e for e in existing.get("files", []) if e.get("side") != "backend"]
    merged = {
        "generatedAt": datetime.now(timezone.utc).isoformat(),
        "files": sorted(kept + backend_entries, key=lambda e: e["path"]),
    }
    MANIFEST_PATH.parent.mkdir(parents=True, exist_ok=True)
    MANIFEST_PATH.write_text(json.dumps(merged, indent=2) + "\n", encoding="utf-8")


def check_mode(entries: list[dict]) -> int:
    existing = load_manifest()
    prev = {
        e["path"]: e["sha256"]
        for e in existing.get("files", [])
        if e.get("side") == "backend"
    }
    stale = False
    for e in entries:
        if prev.get(e["path"]) != e["sha256"]:
            print(f"STALE backend: {e['path']}", file=sys.stderr)
            stale = True
    for key in prev:
        if not any(e["path"] == key for e in entries):
            print(f"MISSING from scan (removed?): {key}", file=sys.stderr)
            stale = True
    if stale:
        return 2
    print(f"OK backend check ({len(entries)} files)")
    return 0


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()

    if not APP_ROOT.is_dir():
        print(f"Missing {APP_ROOT}", file=sys.stderr)
        return 1

    files = iter_py_files()
    entries: list[dict] = []
    index_rows: list[tuple[str, int, Path]] = []
    outputs: list[tuple[Path, str]] = []

    for path in files:
        repo_rel = rel_posix(path)
        symbols = extract_module(path)
        md = render_file(repo_rel, symbols)
        rel_under_app = path.relative_to(APP_ROOT).as_posix()
        out_path = OUT_ROOT / f"{rel_under_app}.md"
        outputs.append((out_path, md))
        entries.append({"path": repo_rel, "sha256": sha256_file(path), "side": "backend"})
        index_rows.append((repo_rel, len(symbols), out_path))

    if args.check:
        return check_mode(entries)

    if OUT_ROOT.exists():
        for p in OUT_ROOT.rglob("*.md"):
            p.unlink()

    for out_path, md in outputs:
        out_path.parent.mkdir(parents=True, exist_ok=True)
        out_path.write_text(md, encoding="utf-8")

    index_lines = [
        "# Backend API reference",
        "",
        f"Production Python modules under `backend/app`. **{len(index_rows)}** files.",
        "",
        "| File | Symbols |",
        "|------|---------|",
    ]
    for repo_rel, count, out_path in index_rows:
        link = out_path.relative_to(OUT_ROOT).as_posix()
        index_lines.append(f"| [{repo_rel}](./{link}) | {count} |")
    index_lines.append("")
    OUT_ROOT.mkdir(parents=True, exist_ok=True)
    (OUT_ROOT / "INDEX.md").write_text("\n".join(index_lines), encoding="utf-8")

    save_manifest(entries)
    print(f"Generated backend API docs: {len(index_rows)} files → {rel_posix(OUT_ROOT)}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
