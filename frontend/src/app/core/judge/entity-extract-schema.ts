import { ClassifyParseError } from './classify-schema';
import { normalizeLanguageCode } from './language-detect';

export type ResearchToolCall = {
  name: string;
  args: Record<string, unknown>;
};

export type EntityExtractPayload = {
  cardNames: string[];
  keywordPhrases: string[];
  abilityPhrases: string[];
  needsClarify: boolean;
  questions: string[];
  researchCalls: ResearchToolCall[];
};

const CARD_LOOKUP_TOOLS = new Set([
  'get_card_by_name',
  'get_card',
  'search_cards',
  'get_card_rulings',
]);

export function entityExtractJsonSchema(availableTools: string[]): string {
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: [
      'cardNames',
      'keywordPhrases',
      'abilityPhrases',
      'needsClarify',
      'questions',
      'researchCalls',
    ],
    properties: {
      cardNames: { type: 'array', items: { type: 'string' } },
      keywordPhrases: { type: 'array', items: { type: 'string' } },
      abilityPhrases: { type: 'array', items: { type: 'string' } },
      needsClarify: { type: 'boolean' },
      questions: { type: 'array', items: { type: 'string' } },
      researchCalls: {
        type: 'array',
        items: {
          type: 'object',
          additionalProperties: false,
          required: ['name', 'args'],
          properties: {
            name: {
              type: 'string',
              enum: availableTools.length ? availableTools : ['lookup_glossary'],
            },
            args: { type: 'object' },
          },
        },
      },
    },
  });
}

export function parseEntityExtractResult(
  raw: string,
  inventoryTools: Set<string>,
): EntityExtractPayload {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ClassifyParseError('Entity extract output is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new ClassifyParseError('Entity extract output must be a JSON object.');
  }

  const researchCalls: ResearchToolCall[] = [];
  const rawCalls = parsed['researchCalls'];
  if (Array.isArray(rawCalls)) {
    for (const item of rawCalls) {
      if (!isRecord(item)) {
        continue;
      }
      const name = typeof item['name'] === 'string' ? item['name'].trim() : '';
      if (!name || !inventoryTools.has(name)) {
        continue;
      }
      const args = isRecord(item['args'])
        ? (item['args'] as Record<string, unknown>)
        : {};
      researchCalls.push({ name, args });
    }
  }

  return {
    cardNames: asStringArray(parsed['cardNames']),
    keywordPhrases: asStringArray(parsed['keywordPhrases']),
    abilityPhrases: asStringArray(parsed['abilityPhrases']),
    needsClarify: Boolean(parsed['needsClarify']),
    questions: asStringArray(parsed['questions']),
    researchCalls,
  };
}

export function emptyEntityExtract(): EntityExtractPayload {
  return {
    cardNames: [],
    keywordPhrases: [],
    abilityPhrases: [],
    needsClarify: false,
    questions: [],
    researchCalls: [],
  };
}

function normalizeTerm(term: string): string {
  return term.trim().toLowerCase();
}

function uniqueTerms(terms: string[]): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const term of terms) {
    const trimmed = term.trim();
    if (!trimmed) {
      continue;
    }
    const key = normalizeTerm(trimmed);
    if (seen.has(key)) {
      continue;
    }
    seen.add(key);
    out.push(trimmed);
  }
  return out;
}

function cardLookupTerm(call: ResearchToolCall): string | null {
  if (!CARD_LOOKUP_TOOLS.has(call.name)) {
    return null;
  }
  for (const key of ['fuzzy', 'exact', 'query', 'term'] as const) {
    const value = call.args[key];
    if (typeof value === 'string' && value.trim()) {
      return value.trim();
    }
  }
  return null;
}

/**
 * Dynamic research plan: glossary-first for every LLM-emitted candidate term.
 * Does not add card lookups here — those run only after glossary miss in the orchestrator.
 * No domain string lists or regex; buckets come from the LLM as-is.
 */
export function planResearchCalls(
  payload: EntityExtractPayload,
  input: { languageCode: string; availableTools: ReadonlySet<string> },
): EntityExtractPayload {
  const candidateTerms = uniqueTerms([
    ...payload.keywordPhrases,
    ...payload.abilityPhrases,
    ...payload.cardNames,
  ]);

  const glossaryCalls: ResearchToolCall[] = [];
  if (input.availableTools.has('lookup_glossary')) {
    const lang = normalizeLanguageCode(input.languageCode);
    for (const term of candidateTerms) {
      const args: Record<string, unknown> = { term };
      if (lang && lang !== 'und') {
        args['language'] = lang;
      }
      glossaryCalls.push({ name: 'lookup_glossary', args });
    }
  }

  // Keep non-card LLM calls (e.g. get_catalog). Defer card lookups to post-glossary phase.
  const otherCalls = payload.researchCalls.filter(
    (call) =>
      input.availableTools.has(call.name) && !CARD_LOOKUP_TOOLS.has(call.name),
  );

  // Prefer a single glossary call per term (from plan), then other tools.
  const seenGlossary = new Set<string>();
  const merged: ResearchToolCall[] = [];
  for (const call of [...glossaryCalls, ...otherCalls]) {
    if (call.name === 'lookup_glossary') {
      const term =
        typeof call.args['term'] === 'string' ? call.args['term'] : '';
      const key = normalizeTerm(term);
      if (!key || seenGlossary.has(key)) {
        continue;
      }
      seenGlossary.add(key);
    }
    merged.push(call);
  }

  return { ...payload, researchCalls: merged };
}

/** @deprecated Use planResearchCalls — kept as alias for older imports. */
export function ensureResearchCalls(
  payload: EntityExtractPayload,
  input: { languageCode: string; availableTools: ReadonlySet<string> },
): EntityExtractPayload {
  return planResearchCalls(payload, input);
}

export function isCardLookupTool(name: string): boolean {
  return CARD_LOOKUP_TOOLS.has(name);
}

export { cardLookupTerm };

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ClassifyParseError('Empty entity extract output.');
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  throw new ClassifyParseError('No JSON object found in entity extract output.');
}

function asStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter(Boolean);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}
