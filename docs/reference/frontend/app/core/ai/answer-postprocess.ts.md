# `frontend/src/app/core/ai/answer-postprocess.ts`

Generated API reference. Symbols: **7**.

## Reverse call index (same-file)

- `add` ← `extractCitationsFromText`
- `exec` ← `extractCitationsFromText`
- `extractThinkBlocks` ← `stripThinkTags`
- `filter` ← `filterCitationsToAllowed`, `normalizeVerdictSection`
- `find` ← `normalizeVerdictSection`
- `has` ← `extractCitationsFromText`, `filterCitationsToAllowed`
- `join` ← `extractThinkBlocks`
- `map` ← `filterCitationsToAllowed`
- `match` ← `forceVerdictConditional`, `normalizeVerdictSection`
- `push` ← `extractCitationsFromText`, `extractThinkBlocks`
- `replace` ← `extractThinkBlocks`, `filterCitationsToAllowed`, `forceVerdictConditional`, `normalizeVerdictSection`
- `search` ← `extractThinkBlocks`
- `slice` ← `extractThinkBlocks`
- `test` ← `forceVerdictConditional`, `normalizeVerdictSection`
- `toLowerCase` ← `extractCitationsFromText`, `filterCitationsToAllowed`, `normalizeVerdictSection`
- `trim` ← `extractCitationsFromText`, `extractThinkBlocks`, `filterCitationsToAllowed`, `normalizeVerdictSection`
- `trimEnd` ← `forceVerdictConditional`
- `warn` ← `forceVerdictConditional`

## Symbols

### `VerdictValue`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:2`
- **Export:** yes
- **Visibility:** public
- **Returns:** `(typeof VERDICT_VALUES)[number]`
- **Called by:** see module reverse index / flow diagrams

### `forceVerdictConditional`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:8`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `missingNote`: `string`
- **Returns:** `string`
- **Calls:** `/^##\s*Missing info\b/im.test()`, `console.warn()`, `out.match()`, `out.replace()`, `out.trimEnd()`
- **Called by:** see module reverse index / flow diagrams

### `normalizeVerdictSection`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:33`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `{
  text: string;
  corrected: boolean;
  verdict: VerdictValue | null;
}`
- **Calls:** `VERDICT_VALUES.filter()`, `VERDICT_VALUES.find()`, `match[1]!.trim()`, `new RegExp(`\\b${v}\\b`, 'i').test()`, `raw.toLowerCase()`, `text.match()`, `text.replace()`, `v.toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `extractThinkBlocks`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:61`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `{
  thinking: string;
  remainder: string;
}`
- **Calls:** `(body ?? '').trim()`, `(text ?? '').replace()`, `match
        .slice()`, `match
        .slice(0, heading)
        .replace()`, `match
        .slice(0, heading)
        .replace(/^<think\b[^>]*>/i, '')
        .trim()`, `match.replace()`, `match.replace(/^<think\b[^>]*>/i, '').trim()`, `match.search()`, `match.slice()`, `parts.join('\n\n').trim()`, `parts.join()`, `parts.push()`, `remainder.replace()`, `remainder.replace(/\n{3,}/g, '\n\n').trim()`
- **Called by:** `stripThinkTags`

### `stripThinkTags`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:102`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string`
- **Calls:** `extractThinkBlocks()`
- **Called by:** see module reverse index / flow diagrams

### `extractCitationsFromText`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:112`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `string[]`
- **Calls:** `found.push()`, `id.toLowerCase()`, `match[1]?.trim()`, `pattern.exec()`, `seen.add()`, `seen.has()`
- **Called by:** see module reverse index / flow diagrams

### `filterCitationsToAllowed`
- **Kind:** function
- **File:** `frontend/src/app/core/ai/answer-postprocess.ts:134`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `citations`: `string[]`
  - `allowedRuleRefs`: `ReadonlySet<string>`
- **Returns:** `string[]`
- **Calls:** `[...allowedRuleRefs].map()`, `allowed.has()`, `citations.filter()`, `cite.replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace()`, `cite.replace(/^\{?\s*CR\s+/i, '').replace(/\s*\}?$/, '').trim()`, `id.toLowerCase()`, `r.trim()`, `r.trim().toLowerCase()`
- **Called by:** see module reverse index / flow diagrams
