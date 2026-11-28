# `frontend/src/app/core/judge/judge-prompt.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `filter` ← `buildJudgeSystemPrompt`
- `forEach` ← `buildJudgeSystemPrompt`
- `join` ← `buildAmbiguityVsPlanPrompt`, `buildCitationsExtractPrompt`, `buildClarifyLocalizePrompt`, `buildClassifyPrompt`, `buildEntityExtractPrompt`, `buildInterpretationPlanPrompt`, `buildJudgeSystemPrompt`, `buildOutOfScopeLocalizePrompt`, `clarifyFallbackMessage`
- `map` ← `buildClarifyLocalizePrompt`, `buildJudgeSystemPrompt`, `clarifyFallbackMessage`
- `push` ← `buildJudgeSystemPrompt`
- `stringify` ← `buildAmbiguityVsPlanPrompt`, `buildClassifyPrompt`, `buildEntityExtractPrompt`, `buildInterpretationPlanPrompt`

## Symbols

### `JudgePromptInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:17`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  language: DetectedLanguage;
  tools: ToolDescriptor[];
  assumptions: string[];
  includeSpellbook: boolean;
  /** Complexity scope (local finite vs global/undecidable). */
  scope?: 'local' | 'global';
  /** Catalog honesty — drives Confirmed vs Conditional vs Insufficient. */
  coverageRegime?: CoverageRegime;
  /** Why coverage is insufficient (pathology vs parse). */
  insufficientReason?: InsufficientReason;
  /** Soft cause when best_effort (catalog incompleteness). */
  coverageCause?: CoverageCause;
  interpretationPlan?: InterpretationPlan;
}`
- **Called by:** see module reverse index / flow diagrams

### `InterpretationPlanStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:33`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  label: string;
  ruleRefs: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `InterpretationPlanPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:39`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  label: string;
  steps: InterpretationPlanStep[];
  /** Temporal constraint for the LLM (English). */
  note?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `InterpretationPlan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:47`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  phases: InterpretationPlanPhase[];
  /** Flattened steps for ambiguity / trace counts. */
  steps: InterpretationPlanStep[];
}`
- **Called by:** see module reverse index / flow diagrams

### `buildJudgeSystemPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:57`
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
    'Cite official rule ids as CR {id} (example: CR 100.1a). Only cite ruleRefs present in the provided graph closure / passages.',
    'Identify missing information and ask clarifying questions when needed.',
    ...scopeLines,
    ...coverageLines,
    ...planLines,
    assumptions,
    'Return ONLY one JSON object (no Markdown headings):',
    '{"verdict":"Confirmed|Conditional|Insufficient","assumptions":[],"answer":"...","citations":["CR 100.1a"],"missingInfo":[],"limits":"..."}',
    'verdict: exactly one of Confirmed, Conditional, Insufficient — obey Coverage lines above.',
    'answer: ordered resolution steps (what happens when) in the user language; one claim per step; follow plan phases; not "Apply {rule}" per ref.',
    'citations: CR {id} strings only from the provided graph closure / passages.',
    'missingInfo: mechanical slots still unknown, or coverage honesty notes when required.',
    'limits: optional; include only for global/undecidable scope (Portuguese or user language).',
    'Available tools:',
    toolLines || '(none)',
  ]
    .filter()`, `[
    'You are a Magic: The Gathering rules judge running fully in the browser.',
    langLine,
    'Source priority (highest first): Comprehensive Rules → Oracle Text → Rulings → Commander Spellbook.',
    `Priority codes: ${SOURCE_PRIORITY.join(' > ')}.`,
    spellbookLine,
    'Never invent card text or rule text. If sources are missing, say so.',
    'Differentiate Confirmed conclusions from Conditional ones.',
    'Cite official rule ids as CR {id} (example: CR 100.1a). Only cite ruleRefs present in the provided graph closure / passages.',
    'Identify missing information and ask clarifying questions when needed.',
    ...scopeLines,
    ...coverageLines,
    ...planLines,
    assumptions,
    'Return ONLY one JSON object (no Markdown headings):',
    '{"verdict":"Confirmed|Conditional|Insufficient","assumptions":[],"answer":"...","citations":["CR 100.1a"],"missingInfo":[],"limits":"..."}',
    'verdict: exactly one of Confirmed, Conditional, Insufficient — obey Coverage lines above.',
    'answer: ordered resolution steps (what happens when) in the user language; one claim per step; follow plan phases; not "Apply {rule}" per ref.',
    'citations: CR {id} strings only from the provided graph closure / passages.',
    'missingInfo: mechanical slots still unknown, or coverage honesty notes when required.',
    'limits: optional; include only for global/undecidable scope (Portuguese or user language).',
    'Available tools:',
    toolLines || '(none)',
  ]
    .filter(Boolean)
    .join()`, `input.assumptions.map((a) => `- ${a}`).join()`, `input.assumptions.map()`, `input.tools
    .map((t) => `- ${t.name}: ${t.description}`)
    .join()`, `input.tools
    .map()`, `phase.steps.forEach()`, `plan.steps.map()`, `planLines.push()`, `step.ruleRefs.map((r) => `CR ${r}`).join()`, `step.ruleRefs.map()`
- **Called by:** see module reverse index / flow diagrams

### `buildInterpretationPlanPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:173`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  message: string;
  ruleRefs: string[];
  languageCode: string;
}`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `[
    'Produce an ordered interpretation plan for a Magic: The Gathering rules question.',
    'Return ONLY one JSON object: {"steps":[{"label":"...","ruleRefs":["100.1a"]}]}',
    'Each ruleRefs entry MUST be chosen from the allowedRuleRefs list — never invent ids.',
    'Steps must follow resolution order (what happens when), NOT "Apply {ruleRef}" for every ref.',
    'Example shape: declare attackers/blockers → first damage step → required checks → second damage step.',
    'Use as many short steps as the interaction needs. One claim per step. Labels in English.',
    `languageCode: ${input.languageCode}`,
    `allowedRuleRefs: ${JSON.stringify(input.ruleRefs)}`,
    '',
    'User message:',
    input.message,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildAmbiguityVsPlanPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:196`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  message: string;
  planSteps: { label: string; ruleRefs: string[] }[];
  entities: {
    cardNames: string[];
    keywordPhrases: string[];
  };
  languageCode: string;
}`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`, `[
    'Compare the user message to the interpretation plan for a Magic rules question.',
    'Return ONLY JSON: {"needsClarify":boolean,"questions":string[],"assumptions":string[],"missingSlots":string[]}',
    'needsClarify=true when the plan requires mechanical slots the message does not specify',
    '(e.g. who is attacking/blocking, which object an effect applies to, ordered choices).',
    'If planSteps reference a binary mechanical slot (attacking vs blocking, controller vs opponent, etc.)',
    'and the user message uses a vague phrase that does not choose that slot, set needsClarify=true',
    'and put BOTH alternatives in missingSlots. Do NOT invent assumptions that pick both sides',
    '(e.g. never assume a creature is both attacking and blocking). Assumptions must not replace missingSlots.',
    'questions and assumptions in English. missingSlots: short English slot names.',
    'If the message is complete enough to apply the plan, needsClarify=false and questions=[].',
    `languageCode: ${input.languageCode}`,
    `entities: ${JSON.stringify(input.entities)}`,
    `planSteps: ${JSON.stringify(input.planSteps)}`,
    '',
    'User message:',
    input.message,
  ].join()`
- **Called by:** see module reverse index / flow diagrams

### `buildClassifyPrompt`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:225`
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
    'questionKind: rule_interpretation (how a rule/keyword works) | state_resolution (specific board state / what happens next).',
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:256`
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
    'Descriptive phrases like "creature with first strike" belong in keywordPhrases, not cardNames.',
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:285`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:297`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:316`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:329`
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
- **File:** `frontend/src/app/core/judge/judge-prompt.ts:340`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `language`: `DetectedLanguage`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams
