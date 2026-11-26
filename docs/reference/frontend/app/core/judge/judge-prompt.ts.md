# `frontend/src/app/core/judge/judge-prompt.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `join` ← `buildCitationsExtractPrompt`, `buildClarifyLocalizePrompt`, `buildClassifyPrompt`, `buildJudgeSystemPrompt`, `buildOutOfScopeLocalizePrompt`, `clarifyFallbackMessage`
- `map` ← `buildClarifyLocalizePrompt`, `buildJudgeSystemPrompt`, `clarifyFallbackMessage`
- `stringify` ← `buildClassifyPrompt`

## Symbols

### `JudgePromptInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:5`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  language: DetectedLanguage;
  tools: ToolDescriptor[];
  assumptions: string[];
  includeSpellbook: boolean;
}`
- **Called by:** see module reverse index / flow diagrams

### `buildJudgeSystemPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:16`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `JudgePromptInput`
- **Returns:** `string`
- **Calls:** `SOURCE_PRIORITY.join()`, `[
    'You are a Magic: The Gathering rules judge running fully in the browser.',
    langLine,
    'Source priority (highest first): Comprehensive Rules → Oracle Text → Rulings → Commander Spellbook.',
    `Priority codes: ${SOURCE_PRIORITY.join(' > ')}.`,
    spellbookLine,
    'Never invent card text or rule text. If sources are missing, say so.',
    'Differentiate Confirmed conclusions from Conditional ones.',
    'Cite official rule ids as CR {id} (example: CR 100.1a).',
    'Identify missing information and ask clarifying questions when needed.',
    assumptions,
    'Answer format (Markdown; keep these English headings):',
    '## Verdict',
    'Confirmed | Conditional | Insufficient',
    '## Assumptions',
    '## Answer',
    '## Citations',
    '## Missing info',
    'Available tools:',
    toolLines || '(none)',
  ].join()`, `input.assumptions.map((a) => `- ${a}`).join()`, `input.assumptions.map()`, `input.tools
    .map((t) => `- ${t.name}: ${t.description}`)
    .join()`, `input.tools
    .map()`
- **Called by:** see module reverse index / flow diagrams

### `buildClassifyPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:58`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  message: string;
  availableTools: string[];
  availableCorpora: string[];
}`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `[
    'You classify a Magic: The Gathering judge chat turn.',
    'Return ONLY one JSON object matching the schema. No markdown fences.',
    'Detect the user message language (ISO 639-1). Use "und" if unknown.',
    'Pick domain: rules | deckbuilding | synergy | combo | clarify | out_of_scope.',
    'needsClarify=true when board state or card names are too vague to judge.',
    'questions and assumptions must be English canonical strings (localized later).',
    'toolAllowlist: subset of availableTools only (empty for clarify/out_of_scope).',
    'corpusId: one of availableCorpora, or null when no local corpus applies.',
    'includeSpellbook: true only when combo/Spellbook tools are needed.',
    'ruleIds: any Comprehensive Rules ids clearly relevant (may be empty).',
    '',
    `availableTools: ${JSON.stringify(input.availableTools)}`,
    `availableCorpora: ${JSON.stringify(input.availableCorpora)}`,
    '',
    'User message:',
    input.message,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildCitationsExtractPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:83`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `answer`: `string`
- **Returns:** `string`
- **Calls:** `[
    'Extract citation strings from this Magic judge answer.',
    'Return ONLY JSON: {"citations":["..."]}.',
    'Include CR rule ids as "CR {id}" and other short source lines referenced.',
    'Do not invent citations that are not present in the answer.',
    '',
    answer,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildClarifyLocalizePrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:95`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
  - `questions`: `string[]`
- **Returns:** `string`
- **Calls:** `[
    `Rewrite the following clarifying questions in ${target}.`,
    'Output only the localized questions as a short numbered list.',
    'Do not answer the rules question itself.',
    '',
    list,
  ].join()`, `questions.map((q, i) => `${i + 1}. ${q}`).join()`, `questions.map()`
- **Called by:** see module reverse index / flow diagrams

### `buildOutOfScopeLocalizePrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:114`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
- **Returns:** `string`
- **Calls:** `[
    `Write one short sentence in ${target} saying you only help with Magic: The Gathering rules, cards, and combos.`,
    'Output only that sentence.',
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `clarifyFallbackMessage`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:127`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
  - `questions`: `string[]`
- **Returns:** `string`
- **Calls:** `[header, ...questions.map((q, i) => `${i + 1}. ${q}`)].join()`, `questions.map()`
- **Called by:** see module reverse index / flow diagrams

### `outOfScopeFallbackMessage`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:138`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
