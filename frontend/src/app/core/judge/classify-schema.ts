import type { Domain } from '../../shared';
import type { CorpusId } from '../../shared/models/domain';
import type {
  DetectedLanguage,
  IntentResult,
  QuestionKind,
} from '../ai/contracts';
import { languageDisplayName, normalizeLanguageCode } from './language-detect';

export const DOMAINS: readonly Domain[] = ['judge', 'out_of_scope'] as const;

export const QUESTION_KINDS: readonly QuestionKind[] = [
  'rule_interpretation',
  'state_resolution',
] as const;

export type ClassifyLlmPayload = {
  languageCode: string;
  languageConfidence: number;
  domain: Domain;
  confidence: number;
  questionKind: QuestionKind;
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
  corpusId: CorpusId | null;
};

/** JSON Schema string for WebLLM constrained decode. */
export function classifyJsonSchema(availableCorpora: string[]): string {
  const corpusEnum = [...availableCorpora, 'null'];
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: [
      'languageCode',
      'languageConfidence',
      'domain',
      'confidence',
      'questionKind',
      'needsClarify',
      'questions',
      'assumptions',
      'corpusId',
    ],
    properties: {
      languageCode: { type: 'string' },
      languageConfidence: { type: 'number' },
      domain: { type: 'string', enum: [...DOMAINS] },
      confidence: { type: 'number' },
      questionKind: { type: 'string', enum: [...QUESTION_KINDS] },
      needsClarify: { type: 'boolean' },
      questions: { type: 'array', items: { type: 'string' } },
      assumptions: { type: 'array', items: { type: 'string' } },
      corpusId: { type: 'string', enum: corpusEnum },
    },
  });
}

export type CitationsLlmPayload = {
  citations: string[];
};

export function citationsJsonSchema(): string {
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: ['citations'],
    properties: {
      citations: { type: 'array', items: { type: 'string' } },
    },
  });
}

export class ClassifyParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'ClassifyParseError';
  }
}

/**
 * Parse and validate LLM classify JSON. Corpus ids are intersected with the
 * runtime inventory; tools are no longer selected at classify time.
 */
export function parseClassifyResult(
  raw: string,
  inventory: { corpora: Set<string> },
): ClassifyLlmPayload {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ClassifyParseError('Classify output is not valid JSON.');
  }

  if (!isRecord(parsed)) {
    throw new ClassifyParseError('Classify output must be a JSON object.');
  }

  const domain = parsed['domain'];
  if (typeof domain !== 'string' || !DOMAINS.includes(domain as Domain)) {
    throw new ClassifyParseError(`Invalid domain: ${String(domain)}`);
  }

  const languageCode =
    typeof parsed['languageCode'] === 'string' && parsed['languageCode'].trim()
      ? normalizeLanguageCode(parsed['languageCode'])
      : 'und';

  const languageConfidence = clamp01(
    typeof parsed['languageConfidence'] === 'number'
      ? parsed['languageConfidence']
      : 0,
  );
  const confidence = clamp01(
    typeof parsed['confidence'] === 'number' ? parsed['confidence'] : 0,
  );

  const corpusRaw = parsed['corpusId'];
  let corpusId: CorpusId | null = null;
  if (corpusRaw === null || corpusRaw === 'null' || corpusRaw === undefined) {
    corpusId = null;
  } else if (typeof corpusRaw === 'string' && inventory.corpora.has(corpusRaw)) {
    corpusId = corpusRaw as CorpusId;
  } else {
    corpusId = null;
  }

  const questionKindRaw = parsed['questionKind'];
  const questionKind: QuestionKind =
    typeof questionKindRaw === 'string' &&
    QUESTION_KINDS.includes(questionKindRaw as QuestionKind)
      ? (questionKindRaw as QuestionKind)
      : 'rule_interpretation';

  return {
    languageCode,
    languageConfidence,
    domain: domain as Domain,
    confidence,
    questionKind,
    needsClarify: Boolean(parsed['needsClarify']),
    questions: asStringArray(parsed['questions']),
    assumptions: asStringArray(parsed['assumptions']),
    corpusId,
  };
}

export function parseCitationsResult(raw: string): string[] {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new ClassifyParseError('Citations output is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new ClassifyParseError('Citations output must be a JSON object.');
  }
  return asStringArray(parsed['citations']).filter(
    (c) => c.length > 0 && c.length < 120,
  );
}

export function toIntentResult(
  payload: ClassifyLlmPayload,
  extras?: { usedFallback?: boolean; rawJsonPreview?: string },
): IntentResult {
  const language: DetectedLanguage = {
    code: payload.languageCode || 'und',
    displayName: languageDisplayName(payload.languageCode || 'und'),
    confidence: payload.languageConfidence,
  };

  return {
    domain: payload.domain,
    confidence: payload.confidence,
    corpusId: payload.corpusId,
    language,
    questionKind: payload.questionKind,
    needsClarify: payload.needsClarify,
    questions: payload.questions,
    assumptions: payload.assumptions,
    usedFallback: extras?.usedFallback,
    rawJsonPreview: extras?.rawJsonPreview,
  };
}

export function safeClassifyFallback(inventory: {
  corpora: string[];
}): IntentResult {
  const corpusId =
    inventory.corpora.length > 0
      ? (inventory.corpora[0] as CorpusId)
      : null;
  return {
    domain: 'judge',
    confidence: 0,
    corpusId,
    language: {
      code: 'und',
      displayName: languageDisplayName('und'),
      confidence: 0,
    },
    questionKind: 'rule_interpretation',
    needsClarify: false,
    questions: [],
    assumptions: [],
    usedFallback: true,
  };
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new ClassifyParseError('Empty classify output.');
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  throw new ClassifyParseError('No JSON object found in classify output.');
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

function clamp01(n: number): number {
  if (!Number.isFinite(n)) {
    return 0;
  }
  return Math.min(1, Math.max(0, n));
}
