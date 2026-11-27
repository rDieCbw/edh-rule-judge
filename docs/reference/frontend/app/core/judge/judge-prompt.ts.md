# `frontend/src/app/core/judge/judge-prompt.ts`

Generated API reference. Symbols: **9**.

## Reverse call index (same-file)

- `join` ← `buildCitationsExtractPrompt`, `buildClarifyLocalizePrompt`, `buildClassifyPrompt`, `buildEntityExtractPrompt`, `buildJudgeSystemPrompt`, `buildOutOfScopeLocalizePrompt`, `clarifyFallbackMessage`
- `map` ← `buildClarifyLocalizePrompt`, `buildJudgeSystemPrompt`, `clarifyFallbackMessage`
- `stringify` ← `buildClassifyPrompt`, `buildEntityExtractPrompt`

## Symbols

### `JudgePromptInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:12`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:23`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:65`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  message: string;
  availableCorpora: string[];
}`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `[
    'You are a Magic: The Gathering rules judge',
    'You are created to help users with: ',
    '- Magic: The Gathering complex rules questions',
    '- Magic: The Gathering card information questions',
    '- Magic: The Gathering card rulings questions',
    '- Magic: The Gathering cards interactions questions',
    'Return ONLY one JSON object matching the schema. No markdown fences.',
    'Detect the user message language (ISO 639-1). Use "und" if unknown.',
    'Pick domain: judge (default) | out_of_scope.',
    'Use judge for any Magic rules, cards, board state, or combo question.',
    'Use out_of_scope only when the message is not about Magic: The Gathering.',
    'needsClarify=true only when board state or card identity is too vague to judge.',
    'If the user already named cards, do not ask which cards they mean; set needsClarify=false.',
    'questions must be empty when needsClarify=false.',
    'questions and assumptions must be English canonical strings (localized later).',
    'Do not translate localized keyword names in assumptions (e.g. never invent that iniciativa means haste).',
    'corpusId: one of availableCorpora for judge turns, or null for out_of_scope.',
    '',
    `availableCorpora: ${JSON.stringify(input.availableCorpora)}`,
    '',
    'User message:',
    input.message,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildEntityExtractPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:95`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  message: string;
  availableTools: string[];
  languageCode: string;
}`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `[
    'Extract research needs for a Magic: The Gathering judge question.',
    'Return ONLY one JSON object matching the schema. No markdown fences.',
    'keywordPhrases: keyword abilities/actions EXACTLY as the user wrote them (any language).',
    'abilityPhrases: other ability text snippets the user wrote (may be empty).',
    'cardNames: proper card names as the user wrote them (any language / localized print names OK). Do not translate.',
    'Generic unnamed creatures/spells are NOT cardNames — leave cardNames empty for those.',
    'Do NOT put keyword abilities into cardNames. Do NOT invent English keyword translations.',
    'needsClarify=true only if the board is too vague after naming what you extracted.',
    'questions: English clarifying questions only when needsClarify=true; else [].',
    'researchCalls: prefer lookup_glossary for keyword/ability phrases (args {term, language}).',
    'Do not use get_card_by_name / search_cards for keyword phrases — glossary comes first; cards are resolved later if needed.',
    'Optional: get_catalog as a supplement only.',
    'Example shape: {"cardNames":[],"keywordPhrases":["..."],"abilityPhrases":[],"needsClarify":false,"questions":[],"researchCalls":[{"name":"lookup_glossary","args":{"term":"...","language":"pt"}}]}',
    '',
    `languageCode: ${input.languageCode}`,
    `availableTools: ${JSON.stringify(input.availableTools)}`,
    '',
    'User message:',
    input.message,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildCitationsExtractPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:123`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `answer`: `string`
- **Returns:** `string`
- **Calls:** `[
    'Extract citation strings from this Magic: The Gathering comprehensive rules book (CR).',
    'Return ONLY JSON: {"citations":["..."]}.',
    'Include rule ids as "{rule_id}" and other short source lines referenced.',
    'Do not invent citations that are not present in the CR.',
    '',
    answer,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildClarifyLocalizePrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:135`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
  - `questions`: `string[]`
- **Returns:** `string`
- **Calls:** `[
    `Rewrite the following clarifying questions in ${target} for the user.`,
    'Output only the localized questions as a short numbered list.',
    'Do not answer the rules question itself.',
    '',
    list,
  ].join()`, `questions.map((q, i) => `${i + 1}. ${q}`).join()`, `questions.map()`
- **Called by:** see module reverse index / flow diagrams

### `buildOutOfScopeLocalizePrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:154`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:167`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:178`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
