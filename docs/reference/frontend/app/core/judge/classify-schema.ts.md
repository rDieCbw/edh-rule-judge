# `frontend/src/app/core/judge/classify-schema.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `asStringArray` ← `parseCitationsResult`, `parseClassifyResult`
- `Boolean` ← `parseClassifyResult`
- `clamp01` ← `parseClassifyResult`
- `endsWith` ← `extractJsonObject`
- `extractJsonObject` ← `parseCitationsResult`, `parseClassifyResult`
- `filter` ← `asStringArray`, `parseCitationsResult`, `parseClassifyResult`
- `has` ← `parseClassifyResult`
- `includes` ← `parseClassifyResult`
- `indexOf` ← `extractJsonObject`
- `isArray` ← `asStringArray`, `isRecord`
- `isFinite` ← `clamp01`
- `isRecord` ← `parseCitationsResult`, `parseClassifyResult`
- `languageDisplayName` ← `safeClassifyFallback`, `toIntentResult`
- `lastIndexOf` ← `extractJsonObject`
- `map` ← `asStringArray`
- `max` ← `clamp01`
- `min` ← `clamp01`
- `parse` ← `parseCitationsResult`, `parseClassifyResult`
- `slice` ← `extractJsonObject`
- `startsWith` ← `extractJsonObject`
- `String` ← `parseClassifyResult`
- `stringify` ← `citationsJsonSchema`, `classifyJsonSchema`
- `toLowerCase` ← `parseClassifyResult`
- `trim` ← `asStringArray`, `extractJsonObject`, `parseClassifyResult`

## Symbols

### `ClassifyLlmPayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/classify-schema.ts:15`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  languageCode: string;
  languageConfidence: number;
  domain: Domain;
  confidence: number;
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
  toolAllowlist: string[];
  corpusId: CorpusId | null;
  includeSpellbook: boolean;
  ruleIds: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `classifyJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:30`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `availableCorpora`: `string[]`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `CitationsLlmPayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/classify-schema.ts:64`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  citations: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `citationsJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:68`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `ClassifyParseError`
- **Kind:** class
- **File:** `frontend/src/app/core/judge/classify-schema.ts:79`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `ClassifyParseError.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/judge/classify-schema.ts:80`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
- **Returns:** `unknown`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `parseClassifyResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:90`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
  - `inventory`: `{ tools: Set<string>; corpora: Set<string> }`
- **Returns:** `ClassifyLlmPayload`
- **Calls:** `Boolean()`, `DOMAINS.includes()`, `JSON.parse()`, `String()`, `asStringArray()`, `asStringArray(parsed['toolAllowlist']).filter()`, `clamp01()`, `extractJsonObject()`, `inventory.corpora.has()`, `inventory.tools.has()`, `isRecord()`, `parsed['languageCode'].trim()`, `parsed['languageCode'].trim().toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `parseCitationsResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:154`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string[]`
- **Calls:** `JSON.parse()`, `asStringArray()`, `asStringArray(parsed['citations']).filter()`, `extractJsonObject()`, `isRecord()`
- **Called by:** see module reverse index / flow diagrams

### `toIntentResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:168`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `ClassifyLlmPayload`
  - `extras`: `{ usedFallback?: boolean; rawJsonPreview?: string }` — (optional)
- **Returns:** `IntentResult`
- **Calls:** `languageDisplayName()`
- **Called by:** see module reverse index / flow diagrams

### `safeClassifyFallback`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:194`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `inventory`: `{
  tools: string[];
  corpora: string[];
}`
- **Returns:** `IntentResult`
- **Calls:** `languageDisplayName()`
- **Called by:** see module reverse index / flow diagrams

### `extractJsonObject`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:221`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string`
- **Calls:** `raw.trim()`, `trimmed.endsWith()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`, `trimmed.startsWith()`
- **Called by:** `parseClassifyResult`, `parseCitationsResult`

### `asStringArray`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:237`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `string[]`
- **Calls:** `Array.isArray()`, `item.trim()`, `value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter()`, `value
    .filter((item): item is string => typeof item === 'string')
    .map()`, `value
    .filter()`
- **Called by:** `parseClassifyResult`, `parseCitationsResult`

### `isRecord`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:247`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `value is Record<string, unknown>`
- **Calls:** `Array.isArray()`
- **Called by:** `parseClassifyResult`, `parseCitationsResult`

### `clamp01`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/classify-schema.ts:251`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `n`: `number`
- **Returns:** `number`
- **Calls:** `Math.max()`, `Math.min()`, `Number.isFinite()`
- **Called by:** `parseClassifyResult`
