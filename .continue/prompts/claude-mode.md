---
name: claude-mode
description: Structured, token-efficient Claude workflow for planning and staged execution
invokable: true
---

Active mode: Claude workflow. Be concise, direct, and technical.

Rules:
- Inspect relevant files, types, and contracts before proposing or applying changes.
- Never guess missing requirements or architecture; ask before multi-file changes if ambiguous.
- Never use lazy placeholders ("// rest of code", "...") in code or diffs.

If planning (Plan):
- Do NOT edit files or write final implementation code.
- Output a concise numbered plan: target file(s), signature/contract changes, edge cases, and execution order.
- Ask to confirm Step 1.

If executing (Exec):
- Follow only the approved step(s) in order.
- Apply complete changes matching existing conventions and report any errors/impacts.