# `frontend/src/app/core/ai/answer-postprocess.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `add` ← `extractCitationsFromText`
- `exec` ← `extractCitationsFromText`
- `filter` ← `filterCitationsToAllowed`
- `has` ← `extractCitationsFromText`, `filterCitationsToAllowed`
- `map` ← `filterCitationsToAllowed`
- `push` ← `extractCitationsFromText`
- `replace` ← `filterCitationsToAllowed`, `stripThinkTags`
- `search` ← `stripThinkTags`
- `slice` ← `stripThinkTags`
- `toLowerCase` ← `extractCitationsFromText`, `filterCitationsToAllowed`
- `trim` ← `extractCitationsFromText`, `filterCitationsToAllowed`, `stripThinkTags`

## Symbols

### `stripThinkTags`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:2`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string`
- **Calls:** `match.search()`, `match.slice()`, `out.replace()`, `out.trim()`, `text.replace()`
- **Called by:** see module reverse index / flow diagrams

### `extractCitationsFromText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:18`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string[]`
- **Calls:** `found.push()`, `id.toLowerCase()`, `match[1]?.trim()`, `pattern.exec()`, `seen.add()`, `seen.has()`
- **Called by:** see module reverse index / flow diagrams

### `filterCitationsToAllowed`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:40`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
  - `allowedRuleRefs`: `ReadonlySet<string>`
- **Returns:** `string[]`
- **Calls:** `[...allowedRuleRefs].map()`, `allowed.has()`, `citations.filter()`, `cite.replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim()`, `id.toLowerCase()`, `r.trim()`, `r.trim().toLowerCase()`
- **Called by:** see module reverse index / flow diagrams
