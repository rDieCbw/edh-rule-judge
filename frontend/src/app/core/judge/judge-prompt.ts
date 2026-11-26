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

/** Extract CR ids and citation lines from a judge answer for the UI. */
export function extractCitedSources(answer: string): string[] {
  const refs = new Set<string>();
  const crRe = /\bCR\s+(\d{3}(?:\.\d+[a-z]?)?)\b/gi;
  let match: RegExpExecArray | null;
  while ((match = crRe.exec(answer)) !== null) {
    refs.add(`CR ${match[1]}`);
  }
  const citationSection = answer.match(
    /##\s*Citations\s*([\s\S]*?)(?=\n##\s|\s*$)/i,
  );
  if (citationSection?.[1]) {
    for (const line of citationSection[1].split('\n')) {
      const cleaned = line.replace(/^[-*]\s*/, '').trim();
      if (cleaned.length > 0 && cleaned.length < 120) {
        refs.add(cleaned);
      }
    }
  }
  return [...refs];
}
