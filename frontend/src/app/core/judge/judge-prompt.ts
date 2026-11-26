import type { ToolDescriptor } from '../../shared';
import type { DetectedLanguage } from './language-detect';
import { SOURCE_PRIORITY } from './source-plan';

export type JudgePromptInput = {
  language: DetectedLanguage;
  tools: ToolDescriptor[];
  assumptions: string[];
  includeSpellbook: boolean;
};

/**
 * Compact judge system prompt for small local models.
 * Answer body must match the user's language; section headers stay English.
 */
export function buildJudgeSystemPrompt(input: JudgePromptInput): string {
  const langLine =
    input.language.code === 'und'
      ? 'Always answer in the same language as the user message.'
      : `Always answer in the same language as the user (detected: ${input.language.code} — ${input.language.displayName}). Cite English CR/Oracle text but explain in that language.`;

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

  return [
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
  ].join('\n');
}

export function buildClassifyPrompt(input: {
  message: string;
  availableTools: string[];
  availableCorpora: string[];
}): string {
  return [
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
  ].join('\n');
}

export function buildCitationsExtractPrompt(answer: string): string {
  return [
    'Extract citation strings from this Magic judge answer.',
    'Return ONLY JSON: {"citations":["..."]}.',
    'Include CR rule ids as "CR {id}" and other short source lines referenced.',
    'Do not invent citations that are not present in the answer.',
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
    `Rewrite the following clarifying questions in ${target}.`,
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
    return 'I only help with Magic: The Gathering rules, cards, and combos.';
  }
  return `I only help with Magic: The Gathering rules, cards, and combos. (Reply language: ${language.displayName}.)`;
}
