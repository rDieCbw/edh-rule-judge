# `frontend/src/app/core/judge/language-detect.ts`

Generated API reference. Symbols: **3**.

## Reverse call index (same-file)

- `normalizeLanguageCode` ← `languageDisplayName`
- `of` ← `languageDisplayName`
- `replace` ← `normalizeLanguageCode`
- `split` ← `normalizeLanguageCode`
- `toLowerCase` ← `normalizeLanguageCode`
- `trim` ← `normalizeLanguageCode`

## Symbols

### `normalizeLanguageCode`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/language-detect.ts:29`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `code`: `string | null | undefined`
- **Returns:** `string`
- **Calls:** `code.trim()`, `code.trim().toLowerCase()`, `code.trim().toLowerCase().replace()`, `raw.split()`
- **Called by:** `languageDisplayName`

### `languageDisplayName`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/language-detect.ts:45`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `code`: `string`
- **Returns:** `string`
- **Calls:** `display.of()`, `normalizeLanguageCode()`
- **Called by:** see module reverse index / flow diagrams

### `undeterminedLanguage`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/language-detect.ts:58`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `DetectedLanguage`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
