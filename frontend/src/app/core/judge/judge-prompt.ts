import type { ToolDescriptor } from '../../shared';
import type { DetectedLanguage } from './language-detect';

/** Source priority codes for the judge system prompt (highest first). */
export const SOURCE_PRIORITY = [
  'comprehensive_rules',
  'oracle_text',
  'rulings',
  'commander_spellbook',
] as const;

export type JudgePromptInput = {
  language: DetectedLanguage;
  tools: ToolDescriptor[];
  assumptions: string[];
  includeSpellbook: boolean;
  regime?: 'local' | 'global';
  interpretationPlan?: InterpretationPlan;
};

export type InterpretationPlanStep = {
  label: string;
  ruleRefs: string[];
};

export type InterpretationPlan = {
  steps: InterpretationPlanStep[];
};

/**
 * Compact judge system prompt for small local models.
 * Answer body must match the user's language; section headers stay English.
 */
export function buildJudgeSystemPrompt(input: JudgePromptInput): string {
  const langLine =
    input.language.code === 'und'
      ? 'Always answer in the same language as the user message.'
      : `Always answer in the same language as the user (detected: ${input.language.code} — ${input.language.displayName}). Cite English CR/Oracle text but explain in the user language.`;

  const toolLines = input.tools
    .map((t) => `- ${t.name}: ${t.description}`)
    .join('\n');

  const assumptions =
    input.assumptions.length > 0
      ? `Known assumptions:\n${input.assumptions.map((a) => `- ${a}`).join('\n')}`
      : 'State any assumptions you must make.';

  const spellbookLine = input.includeSpellbook
    ? 'Commander Spellbook lists cataloged combos only — never treat it as Comprehensive Rules.'
    : 'Do not use Commander Spellbook for this turn.';

  const regime = input.regime ?? 'local';
  const regimeLines =
    regime === 'global'
      ? [
          'Regime: GLOBAL (closure budget exceeded or undecidable interaction).',
          'You MUST include a Markdown section "## Limites da resposta" (or English "## Response limits") stating premises and why no guaranteed algorithmic decision exists.',
          'Prefer Verdict Conditional or Insufficient — never pretend absolute certainty.',
        ]
      : [
          'Regime: LOCAL (finite rule closure under budget).',
          'Ground every material claim in a CR ruleRef from the provided passages/closure.',
        ];

  const planLines =
    input.interpretationPlan && input.interpretationPlan.steps.length > 0
      ? [
          'Ordered interpretation steps (cite these ruleRefs; do not invent others):',
          ...input.interpretationPlan.steps.map((step, index) => {
            const refs = step.ruleRefs.map((r) => `CR ${r}`).join(', ');
            return `${index + 1}. ${step.label}${refs ? ` [${refs}]` : ''}`;
          }),
        ]
      : [];

  return [
    'You are a Magic: The Gathering rules judge running fully in the browser.',
    langLine,
    'Source priority (highest first): Comprehensive Rules → Oracle Text → Rulings → Commander Spellbook.',
    `Priority codes: ${SOURCE_PRIORITY.join(' > ')}.`,
    spellbookLine,
    'Never invent card text or rule text. If sources are missing, say so.',
    'Differentiate Confirmed conclusions from Conditional ones.',
    'Cite official rule ids as CR {id} (example: CR 100.1a). Only cite ruleRefs present in the provided graph closure / passages.',
    'Identify missing information and ask clarifying questions when needed.',
    ...regimeLines,
    ...planLines,
    assumptions,
    'Answer format (Markdown; keep these English headings):',
    '## Verdict',
    'Confirmed | Conditional | Insufficient',
    '## Assumptions',
    '## Answer',
    'In the Answer body, enumerate ordered steps. Use as many steps as the interaction requires — one claim per step.',
    '## Citations',
    '## Missing info',
    regime === 'global' ? '## Limites da resposta' : '',
    'Available tools:',
    toolLines || '(none)',
  ]
    .filter(Boolean)
    .join('\n');
}

export function buildInterpretationPlanPrompt(input: {
  message: string;
  ruleRefs: string[];
  languageCode: string;
}): string {
  return [
    'Produce an ordered interpretation plan for a Magic: The Gathering rules question.',
    'Return ONLY one JSON object: {"steps":[{"label":"...","ruleRefs":["100.1a"]}]}',
    'Each ruleRefs entry MUST be chosen from the allowedRuleRefs list — never invent ids.',
    'Use as many short steps as needed (stack/complex interactions may need many). One claim per step. Labels in English.',
    `languageCode: ${input.languageCode}`,
    `allowedRuleRefs: ${JSON.stringify(input.ruleRefs)}`,
    '',
    'User message:',
    input.message,
  ].join('\n');
}

export function buildClassifyPrompt(input: {
  message: string;
  availableCorpora: string[];
}): string {
  return [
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
  ].join('\n');
}

export function buildEntityExtractPrompt(input: {
  message: string;
  availableTools: string[];
  languageCode: string;
}): string {
  return [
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
  ].join('\n');
}

export function buildCitationsExtractPrompt(answer: string): string {
  return [
    'Extract citation strings from this Magic: The Gathering comprehensive rules book (CR).',
    'Return ONLY JSON: {"citations":["..."]}.',
    'Include rule ids as "{rule_id}" and other short source lines referenced.',
    'Do not invent citations that are not present in the CR.',
    '',
    answer,
  ].join('\n');
}

/** Prompt for one-shot localization of clarifying questions. */
export function buildClarifyLocalizePrompt(
  language: DetectedLanguage,
  questions: string[],
): string {
  const target =
    language.code === 'und'
      ? 'the same language as a typical Magic player asking about rules (match the user)'
      : `${language.displayName} (${language.code})`;
  const list = questions.map((q, i) => `${i + 1}. ${q}`).join('\n');
  return [
    `Rewrite the following clarifying questions in ${target} for the user.`,
    'Output only the localized questions as a short numbered list.',
    'Do not answer the rules question itself.',
    '',
    list,
  ].join('\n');
}

/** Prompt for one-shot localization of out-of-scope refusal. */
export function buildOutOfScopeLocalizePrompt(
  language: DetectedLanguage,
): string {
  const target =
    language.code === 'und'
      ? "the user's language"
      : `${language.displayName} (${language.code})`;
  return [
    `Write one short sentence in ${target} saying you only help with Magic: The Gathering rules, cards, and combos.`,
    'Output only that sentence.',
  ].join('\n');
}

export function clarifyFallbackMessage(
  language: DetectedLanguage,
  questions: string[],
): string {
  const header =
    language.code === 'und'
      ? 'I need more detail before judging:'
      : `I need more detail before judging (please reply in ${language.displayName}):`;
  return [header, ...questions.map((q, i) => `${i + 1}. ${q}`)].join('\n');
}

export function outOfScopeFallbackMessage(
  language: DetectedLanguage,
): string {
  if (language.code === 'und') {
    return 'I only help with Magic: The Gathering rules';
  }
  return `I only help with Magic: The Gathering rules (Reply language: ${language.displayName}.)`;
}
