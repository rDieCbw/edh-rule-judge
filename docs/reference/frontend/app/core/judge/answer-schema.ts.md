# `frontend/src/app/core/judge/answer-schema.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

- `asStringArray` ← `parseAnswerResult`
- `endsWith` ← `extractJsonObject`
- `extractJsonObject` ← `parseAnswerResult`
- `filter` ← `asStringArray`, `degradeAnswerForCitationWarning`
- `find` ← `parseAnswerResult`
- `includes` ← `degradeAnswerForCitationWarning`, `enforceVerdictForCoverageRegime`
- `indexOf` ← `extractJsonObject`
- `isArray` ← `asStringArray`, `isRecord`
- `isRecord` ← `parseAnswerResult`
- `join` ← `degradeAnswerForCitationWarning`, `renderJudgeAnswerMarkdown`
- `lastIndexOf` ← `extractJsonObject`
- `map` ← `asStringArray`, `renderJudgeAnswerMarkdown`
- `parse` ← `parseAnswerResult`
- `push` ← `renderJudgeAnswerMarkdown`
- `slice` ← `extractJsonObject`
- `startsWith` ← `extractJsonObject`
- `stringify` ← `answerJsonSchema`
- `toLowerCase` ← `parseAnswerResult`
- `trim` ← `asStringArray`, `extractJsonObject`, `parseAnswerResult`

## Symbols

### `JudgeAnswerPayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/answer-schema.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  verdict: VerdictValue;
  assumptions: string[];
  answer: string;
  citations: string[];
  missingInfo: string[];
  limits?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `answerJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:20`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `AnswerParseError`
- **Kind:** class
- **File:** `frontend/src/app/core/judge/answer-schema.ts:42`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `AnswerParseError.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/judge/answer-schema.ts:43`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
- **Returns:** `unknown`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `parseAnswerResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:49`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `JudgeAnswerPayload`
- **Calls:** `JSON.parse()`, `VERDICTS.find()`, `asStringArray()`, `extractJsonObject()`, `isRecord()`, `parsed['answer'].trim()`, `parsed['limits'].trim()`, `parsed['verdict'].trim()`, `v.toLowerCase()`, `verdictRaw.toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `degradeAnswerForCitationWarning`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:87`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `JudgeAnswerPayload`
  - `warning`: `string`
  - `requiredChecks`: `string[]`
- **Returns:** `JudgeAnswerPayload`
- **Calls:** `[
    `Citation coverage incomplete (${warning}).`,
    requiredChecks.length
      ? `Required checks: ${requiredChecks.join(', ')}.`
      : null,
  ]
    .filter()`, `[
    `Citation coverage incomplete (${warning}).`,
    requiredChecks.length
      ? `Required checks: ${requiredChecks.join(', ')}.`
      : null,
  ]
    .filter(Boolean)
    .join()`, `payload.missingInfo.includes()`, `requiredChecks.join()`
- **Called by:** see module reverse index / flow diagrams

### `enforceVerdictForCoverageRegime`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:114`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `JudgeAnswerPayload`
  - `coverageRegime`: `CoverageRegime`
- **Returns:** `{ payload: JudgeAnswerPayload; degraded: boolean }`
- **Calls:** `payload.missingInfo.includes()`
- **Called by:** see module reverse index / flow diagrams

### `renderJudgeAnswerMarkdown`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:161`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `JudgeAnswerPayload`
- **Returns:** `string`
- **Calls:** `parts.join()`, `parts.push()`, `payload.assumptions.map((a) => `- ${a}`).join()`, `payload.assumptions.map()`, `payload.citations.map((c) => `- ${c}`).join()`, `payload.citations.map()`, `payload.missingInfo.map((m) => `- ${m}`).join()`, `payload.missingInfo.map()`
- **Called by:** see module reverse index / flow diagrams

### `extractJsonObject`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:192`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string`
- **Calls:** `raw.trim()`, `trimmed.endsWith()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`, `trimmed.startsWith()`
- **Called by:** `parseAnswerResult`

### `asStringArray`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:208`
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
- **Called by:** `parseAnswerResult`

### `isRecord`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:218`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `value is Record<string, unknown>`
- **Calls:** `Array.isArray()`
- **Called by:** `parseAnswerResult`
