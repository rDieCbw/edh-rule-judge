# `frontend/src/app/core/judge/answer-schema.ts`

Generated API reference. Symbols: **25**.

## Reverse call index (same-file)

- `add` ← `parseBulletOrCrLines`
- `asStringArray` ← `parseAnswerResult`, `parseExplanationOutput`, `parseGlossResult`
- `endsWith` ← `extractJsonObject`
- `extractJsonObject` ← `parseAnswerResult`, `parseExplanationOutput`, `parseGlossResult`
- `filter` ← `asStringArray`, `degradeAnswerForCitationWarning`, `parseBulletLines`
- `find` ← `markdownToJudgePayload`, `parseAnswerResult`, `parseGlossResult`
- `flush` ← `splitMarkdownSections`
- `has` ← `parseBulletOrCrLines`
- `includes` ← `degradeAnswerForCitationWarning`, `enforceVerdictForCoverageRegime`, `replaceJudgeCitationsMarkdown`, `withNote`
- `indexOf` ← `extractJsonObject`
- `isArray` ← `asStringArray`, `isRecord`
- `isRecord` ← `parseAnswerResult`, `parseExplanationOutput`, `parseGlossResult`
- `join` ← `degradeAnswerForCitationWarning`, `flush`, `renderJudgeAnswerMarkdown`, `replaceJudgeCitationsMarkdown`, `splitMarkdownSections`
- `lastIndexOf` ← `extractJsonObject`
- `map` ← `asStringArray`, `parseBulletLines`, `renderJudgeAnswerMarkdown`, `replaceJudgeCitationsMarkdown`
- `match` ← `parseBulletOrCrLines`, `splitMarkdownSections`, `splitThinkingAndAnswerMarkdown`
- `parse` ← `parseAnswerResult`, `parseExplanationOutput`, `parseGlossResult`
- `parseBulletLines` ← `markdownToJudgePayload`, `parseBulletOrCrLines`
- `parseBulletOrCrLines` ← `markdownToJudgePayload`
- `push` ← `parseBulletOrCrLines`, `renderJudgeAnswerMarkdown`, `splitMarkdownSections`
- `replace` ← `parseBulletLines`, `replaceJudgeCitationsMarkdown`
- `slice` ← `extractJsonObject`, `splitThinkingAndAnswerMarkdown`
- `split` ← `markdownToJudgePayload`, `parseBulletLines`, `splitMarkdownSections`
- `splitMarkdownSections` ← `markdownToJudgePayload`
- `startsWith` ← `extractJsonObject`
- `stringify` ← `answerJsonSchema`, `explanationJsonSchema`, `glossJsonSchema`
- `test` ← `parseBulletLines`, `splitMarkdownSections`
- `toLowerCase` ← `markdownToJudgePayload`, `parseAnswerResult`, `parseGlossResult`
- `trim` ← `asStringArray`, `extractJsonObject`, `flush`, `markdownToJudgePayload`, `parseAnswerResult`, `parseBulletLines`, `parseExplanationOutput`, `parseGlossResult`, `splitMarkdownSections`, `splitThinkingAndAnswerMarkdown`
- `trimEnd` ← `replaceJudgeCitationsMarkdown`
- `withNote` ← `enforceVerdictForCoverageRegime`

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

### `JudgeGlossPayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/answer-schema.ts:14`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  verdict: VerdictValue;
  assumptions: string[];
  gloss: string;
  citations: string[];
  missingInfo: string[];
  limits?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `answerJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:30`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `glossJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:53`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `ExplanationOutput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/answer-schema.ts:76`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  explanation: string;
  citations: string[];
  limitations: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `explanationJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:82`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `parseExplanationOutput`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:95`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `ExplanationOutput`
- **Calls:** `JSON.parse()`, `asStringArray()`, `extractJsonObject()`, `isRecord()`, `parsed['explanation'].trim()`, `parsed['gloss'].trim()`
- **Called by:** see module reverse index / flow diagrams

### `AnswerParseError`
- **Kind:** class
- **File:** `frontend/src/app/core/judge/answer-schema.ts:122`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `AnswerParseError.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/judge/answer-schema.ts:123`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
- **Returns:** `unknown`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `parseAnswerResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:129`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `JudgeAnswerPayload`
- **Calls:** `JSON.parse()`, `VERDICTS.find()`, `asStringArray()`, `extractJsonObject()`, `isRecord()`, `parsed['answer'].trim()`, `parsed['limits'].trim()`, `parsed['verdict'].trim()`, `v.toLowerCase()`, `verdictRaw.toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `parseGlossResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:167`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `JudgeGlossPayload`
- **Calls:** `JSON.parse()`, `VERDICTS.find()`, `asStringArray()`, `extractJsonObject()`, `isRecord()`, `parsed['answer'].trim()`, `parsed['gloss'].trim()`, `parsed['limits'].trim()`, `parsed['verdict'].trim()`, `v.toLowerCase()`, `verdictRaw.toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `degradeAnswerForCitationWarning`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:209`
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
- **File:** `frontend/src/app/core/judge/answer-schema.ts:239`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `JudgeAnswerPayload`
  - `coverageRegime`: `CoverageRegime`
  - `opts`: `{ engineAnswered?: boolean }` — (optional)
- **Returns:** `{ payload: JudgeAnswerPayload; degraded: boolean }`
- **Calls:** `payload.missingInfo.includes()`, `withNote()`
- **Called by:** see module reverse index / flow diagrams

### `withNote`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/judge/answer-schema.ts:249`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `verdict`: `JudgeAnswerPayload['verdict']`
- **Returns:** `unknown`
- **Calls:** `payload.missingInfo.includes()`
- **Called by:** `enforceVerdictForCoverageRegime`

### `markdownToJudgePayload`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:327`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `markdown`: `string`
- **Returns:** `JudgeAnswerPayload`
- **Calls:** `(markdown ?? '').trim()`, `(sections['Answer'] ?? '').trim()`, `(sections['Verdict'] ?? '').trim()`, `(sections['Verdict'] ?? '').trim().split('\n')[0]?.trim()`, `(sections['Verdict'] ?? '').trim().split()`, `VERDICTS.find()`, `limitsRaw.trim()`, `parseBulletLines()`, `parseBulletOrCrLines()`, `splitMarkdownSections()`, `v.toLowerCase()`, `verdictRaw.toLowerCase()`
- **Called by:** see module reverse index / flow diagrams

### `splitThinkingAndAnswerMarkdown`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:359`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `{
  thinking: string;
  answerMarkdown: string;
}`
- **Calls:** `(raw ?? '').trim()`, `trimmed.match()`, `trimmed.slice()`, `trimmed.slice(0, match.index).trim()`, `trimmed.slice(match.index).trim()`
- **Called by:** see module reverse index / flow diagrams

### `splitMarkdownSections`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:377`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `Record<string, string>`
- **Calls:** `/^answer$/i.test()`, `/^assumptions$/i.test()`, `/^citations$/i.test()`, `/^limites da resposta$/i.test()`, `/^missing info$/i.test()`, `/^response limits$/i.test()`, `/^verdict$/i.test()`, `buf.join('\n').trim()`, `buf.join()`, `buf.push()`, `flush()`, `line.match()`, `text.split()`
- **Called by:** `markdownToJudgePayload`

### `flush`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/judge/answer-schema.ts:382`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `buf.join('\n').trim()`, `buf.join()`
- **Called by:** `splitMarkdownSections`

### `parseBulletLines`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:414`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `block`: `string`
- **Returns:** `string[]`
- **Calls:** `/^(none|\(none\))$/i.test()`, `block
    .split('\n')
    .map((l) => l.trim())
    .filter()`, `block
    .split('\n')
    .map()`, `block
    .split()`, `l.replace()`, `l.replace(/^[-*]\s+/, '').trim()`, `l.trim()`, `lines.map((l) => l.replace(/^[-*]\s+/, '').trim()).filter()`, `lines.map()`
- **Called by:** `markdownToJudgePayload`, `parseBulletOrCrLines`

### `parseBulletOrCrLines`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:425`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `block`: `string`
- **Returns:** `string[]`
- **Calls:** `found.push()`, `item.match()`, `parseBulletLines()`, `seen.add()`, `seen.has()`
- **Called by:** `markdownToJudgePayload`

### `renderJudgeAnswerMarkdown`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:441`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `JudgeAnswerPayload`
- **Returns:** `string`
- **Calls:** `parts.join()`, `parts.push()`, `payload.assumptions.map((a) => `- ${a}`).join()`, `payload.assumptions.map()`, `payload.citations.map((c) => `- ${c}`).join()`, `payload.citations.map()`, `payload.missingInfo.map((m) => `- ${m}`).join()`, `payload.missingInfo.map()`
- **Called by:** see module reverse index / flow diagrams

### `replaceJudgeCitationsMarkdown`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:473`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `markdown`: `string`
  - `citations`: `string[]`
- **Returns:** `string`
- **Calls:** `citations.map((c) => `- ${c}`).join()`, `citations.map()`, `markdown.includes()`, `markdown.replace()`, `markdown.trimEnd()`, `replaced.trimEnd()`
- **Called by:** see module reverse index / flow diagrams

### `extractJsonObject`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:494`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string`
- **Calls:** `raw.trim()`, `trimmed.endsWith()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`, `trimmed.startsWith()`
- **Called by:** `parseExplanationOutput`, `parseAnswerResult`, `parseGlossResult`

### `asStringArray`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:510`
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
- **Called by:** `parseExplanationOutput`, `parseAnswerResult`, `parseGlossResult`

### `isRecord`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/answer-schema.ts:520`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `value is Record<string, unknown>`
- **Calls:** `Array.isArray()`
- **Called by:** `parseExplanationOutput`, `parseAnswerResult`, `parseGlossResult`
