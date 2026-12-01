import type { ToolDescriptor } from '../../shared';
import type {
  CoverageCause,
  CoverageRegime,
  InsufficientReason,
} from '../rag/rules-auditor';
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
  /** Complexity scope (local finite vs global/undecidable). */
  scope?: 'local' | 'global';
  /** Explanation-only coverage (not game resolution validity). */
  coverageRegime?: CoverageRegime;
  /** Why coverage is insufficient (pathology vs parse). */
  insufficientReason?: InsufficientReason;
  /** Soft cause when best_effort (catalog incompleteness). */
  coverageCause?: CoverageCause;
  interpretationPlan?: InterpretationPlan;
  /**
   * When true, Rules Engine trail answered + validated — LLM must not override.
   * Interpretation plan is omitted; authoritative block is injected instead.
   * LLM returns gloss only; chronology is composed deterministically.
   */
  engineAnswered?: boolean;
  /** Deterministic chronology markdown injected when engineAnswered. */
  authoritativeChronology?: string;
};

export type InterpretationPlanStep = {
  label: string;
  ruleRefs: string[];
};

/** Temporal phase derived from graph trail (apply → check → re-apply). */
export type InterpretationPlanPhase = {
  id: string;
  label: string;
  steps: InterpretationPlanStep[];
  /** Temporal constraint for the LLM (English). */
  note?: string;
};

export type InterpretationPlan = {
  phases: InterpretationPlanPhase[];
  /** Flattened steps for ambiguity / trace counts. */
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

  const scope = input.scope ?? 'local';
  const scopeLines =
    scope === 'global'
      ? [
          'Scope: GLOBAL (undecidable interaction / complexity class).',
          'You MUST set limits explaining premises and why no guaranteed algorithmic decision exists.',
          'Prefer Verdict Conditional or Insufficient — never pretend absolute certainty.',
        ]
      : [
          'Scope: LOCAL (finite CR DAG closure for this question).',
          'Ground every material claim in a CR ruleRef from the provided passages/closure.',
        ];

  const coverageRegime = input.coverageRegime ?? 'best_effort';
  const reason = input.insufficientReason;
  const insufficientReasonLine =
    reason === 'pathological_state'
      ? 'Insufficient reason: pathological_state — board configuration may be undecidable; say so in missingInfo/limits.'
      : 'Insufficient reason: unspecified; list what could not be guaranteed in missingInfo.';
  const bestEffortLine =
    input.coverageCause === 'catalog_gap'
      ? 'Coverage: BEST_EFFORT (catalog_gap — missing REQUIRES_CHECK / pin overflow). Explain the missing procedural edge in missingInfo.'
      : 'Coverage: BEST_EFFORT (answerable; catalog may be incomplete for this path).';
  const engineAnswered = input.engineAnswered === true;
  const engineNarrationRules = engineAnswered
    ? [
        'Trail narration rules (do not contradict the resolver trail):',
        '- If the trail records two combat damage steps, the second step OCCURS (e.g. CR 702.4b). Zero damage assignments ≠ the step did not happen.',
        '- A blocked attacker that still has wasBlocked, empty current blockers, and no trample assigns no damage in that step (CR 509.1h, CR 510.1c) — say so explicitly.',
        '- After each combat damage step the trail may show a priority window (CR 510.3) before the next step; do not invent spells unless the trail records them.',
      ]
    : [];
  const coverageLines = engineAnswered
    ? coverageRegime === 'guaranteed'
      ? [
          'AUTHORITATIVE RESOLUTION RESULT — calculated by the Rules Engine; trailValidation ok.',
          'Do not recalculate, reinterpret, or override the result.',
          'Explain recorded trail events using supplied CR references.',
          'Retrieved-graph dependency closure: COMPLETE for explanation.',
          'You MAY emit verdict Confirmed if the trail and passages agree.',
          ...engineNarrationRules,
        ]
      : [
          'AUTHORITATIVE RESOLUTION RESULT — calculated by the Rules Engine; trailValidation ok.',
          'Do not recalculate, reinterpret, or override the result.',
          'Explain recorded trail events using supplied CR references.',
          'Retrieved-graph dependency closure: PARTIAL / incomplete for explanation (pin overflow or catalog gap).',
          'Preserve the calculated outcome. Mark explanation partial in missingInfo/limits.',
          'Never treat citation incompleteness as an impossible or undecidable game state.',
          'Mechanical resolution is confirmed by the engine — you MAY emit verdict Confirmed.',
          'Do not use Conditional solely because explanation pins/citations are incomplete; put documentary gaps in missingInfo/limits.',
          'Never emit Insufficient for a validated engine result.',
          ...engineNarrationRules,
        ]
    : coverageRegime === 'guaranteed'
      ? [
          'Retrieved-graph dependency closure: COMPLETE (explanation only — not proof the game simulation is correct).',
          'Scope of this claim: retrieved_rule_graph / local CR DAG for narration.',
          'You MAY emit verdict Confirmed if the resolver trail (when present) and passages agree and there is no residual ambiguity.',
        ]
      : coverageRegime === 'insufficient'
        ? [
            'Retrieved-graph dependency closure: INCOMPLETE / INSUFFICIENT for explanation.',
            insufficientReasonLine,
            'You MUST emit verdict Insufficient.',
          ]
        : [
            bestEffortLine.replace(
              'Coverage: BEST_EFFORT',
              'Retrieved-graph dependency closure: BEST_EFFORT (explanation only)',
            ),
            'You MUST emit verdict Conditional.',
          ];

  const plan = input.interpretationPlan;
  const planLines: string[] = [];
  // Operational Apply/Check plans belong to the engine — omit when trail answered.
  if (!engineAnswered && plan && plan.phases.length > 0) {
    planLines.push(
      'Phased interpretation plan (follow phase order; cite these ruleRefs; do not invent others):',
      'Checkpoints run BETWEEN applications of the same rule. After a checkpoint, objects removed do not participate in later phases.',
    );
    for (const phase of plan.phases) {
      planLines.push(`Phase ${phase.id} — ${phase.label}:`);
      if (phase.note) {
        planLines.push(`  Note: ${phase.note}`);
      }
      phase.steps.forEach((step, index) => {
        const refs = step.ruleRefs.map((r) => `CR ${r}`).join(', ');
        planLines.push(
          `  ${index + 1}. ${step.label}${refs ? ` [${refs}]` : ''}`,
        );
      });
    }
  } else if (!engineAnswered && plan && plan.steps.length > 0) {
    planLines.push(
      'Ordered interpretation steps (cite these ruleRefs; do not invent others):',
      ...plan.steps.map((step, index) => {
        const refs = step.ruleRefs.map((r) => `CR ${r}`).join(', ');
        return `${index + 1}. ${step.label}${refs ? ` [${refs}]` : ''}`;
      }),
    );
  }

  const chronologyBlock =
    engineAnswered && input.authoritativeChronology
      ? [
          'AUTHORITATIVE CHRONOLOGY (do not rewrite, reorder, or contradict):',
          input.authoritativeChronology,
        ]
      : [];

  const outputLines = engineAnswered
    ? [
        'Output format: stream ONLY short plain-prose explanation paragraphs in the user language (no JSON, no ## headings, no think-tag wrappers).',
        'Explain WHY the recorded chronology events happen. Citations are taken from the trail — do not list CR ids unless woven naturally into prose.',
        'Do NOT recalculate damage, reconstruct combat chronology, reproduce the ResolutionTrail, modify object states, decide blocked status, or invent a second deterministic answer.',
        'Do NOT list damage amounts, invent combat steps, recreate the sequence, or change the final state. Chronology above is authoritative.',
        'Never treat missing citations as an undecidable game state.',
      ]
    : [
        'Output format (streamed Markdown — no JSON, no private reasoning, no think-tag wrappers):',
        'ONLY these Markdown sections in order:',
        '## Verdict',
        '## Assumptions',
        '## Answer',
        '## Citations',
        '## Missing info',
        '## Limites da resposta (optional; global/undecidable only)',
        'Verdict line: exactly one of Confirmed, Conditional, Insufficient — obey Coverage lines above.',
        '## Answer: ordered resolution steps (what happens when) in the user language; one claim per step; follow plan phases; not "Apply {rule}" per ref.',
        '## Citations: bullet list of CR {id} strings only from the provided graph closure / passages.',
        '## Missing info: mechanical slots still unknown, or coverage honesty notes when required.',
      ];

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
    ...scopeLines,
    ...coverageLines,
    ...planLines,
    ...chronologyBlock,
    assumptions,
    ...outputLines,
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
    'Steps must follow resolution order (what happens when), NOT "Apply {ruleRef}" for every ref.',
    'Example shape: declare attackers/blockers → first damage step → required checks → second damage step.',
    'Use as many short steps as the interaction needs. One claim per step. Labels in English.',
    `languageCode: ${input.languageCode}`,
    `allowedRuleRefs: ${JSON.stringify(input.ruleRefs)}`,
    '',
    'User message:',
    input.message,
  ].join('\n');
}

/**
 * Mechanical completeness vs the interpretation plan (user-driven, not domain tables).
 */
export function buildAmbiguityVsPlanPrompt(input: {
  message: string;
  planSteps: { label: string; ruleRefs: string[] }[];
  entities: {
    cardNames: string[];
    keywordPhrases: string[];
  };
  languageCode: string;
}): string {
  return [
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
    'Assumptions that name keyword abilities MUST use English names consistent with entities.keywordPhrases',
    '(after glossary grounding). Do not invent alternate keywords (e.g. never write haste for iniciativa / first strike).',
    `languageCode: ${input.languageCode}`,
    `entities: ${JSON.stringify(input.entities)}`,
    `planSteps: ${JSON.stringify(input.planSteps)}`,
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
    'questionKind: rule_interpretation (how a rule/keyword works) | state_resolution (specific board state / what happens next).',
    'Use judge for any Magic rules, cards, board state, or combo question.',
    'Use out_of_scope only when the message is not about Magic: The Gathering.',
    'needsClarify=true only when board state or card identity is too vague to judge.',
    'If the user already named cards, do not ask which cards they mean; set needsClarify=false.',
    'questions must be empty when needsClarify=false.',
    'questions and assumptions must be English canonical strings (localized later).',
    'assumptions are interpretive hypotheses only — never confirmed combat roles or board facts (GameState validation is authoritative).',
    'Do not translate localized keyword names in assumptions (e.g. never invent that iniciativa means haste).',
    'When the user names keyword abilities, keep assumptions aligned with those abilities in English CR names',
    '(first strike, deathtouch, …) — never substitute a different keyword ability.',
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
