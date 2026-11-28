import type { VerdictValue } from '../ai/answer-postprocess';
import type { CoverageRegime } from '../rag/rules-auditor';

export type JudgeAnswerPayload = {
  verdict: VerdictValue;
  assumptions: string[];
  answer: string;
  citations: string[];
  missingInfo: string[];
  limits?: string;
};

const VERDICTS: readonly VerdictValue[] = [
  'Confirmed',
  'Conditional',
  'Insufficient',
] as const;

/** JSON Schema string for WebLLM constrained decode of the judge answer. */
export function answerJsonSchema(): string {
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: [
      'verdict',
      'assumptions',
      'answer',
      'citations',
      'missingInfo',
    ],
    properties: {
      verdict: { type: 'string', enum: [...VERDICTS] },
      assumptions: { type: 'array', items: { type: 'string' } },
      answer: { type: 'string' },
      citations: { type: 'array', items: { type: 'string' } },
      missingInfo: { type: 'array', items: { type: 'string' } },
      limits: { type: 'string' },
    },
  });
}

export class AnswerParseError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'AnswerParseError';
  }
}

export function parseAnswerResult(raw: string): JudgeAnswerPayload {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AnswerParseError('Answer output is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new AnswerParseError('Answer output must be a JSON object.');
  }
  const verdictRaw =
    typeof parsed['verdict'] === 'string' ? parsed['verdict'].trim() : '';
  const verdict =
    VERDICTS.find((v) => v.toLowerCase() === verdictRaw.toLowerCase()) ?? null;
  if (!verdict) {
    throw new AnswerParseError(`Invalid verdict: ${verdictRaw || '(empty)'}`);
  }
  const answer =
    typeof parsed['answer'] === 'string' ? parsed['answer'].trim() : '';
  if (!answer) {
    throw new AnswerParseError('Answer body is empty.');
  }
  const limits =
    typeof parsed['limits'] === 'string' && parsed['limits'].trim()
      ? parsed['limits'].trim()
      : undefined;
  return {
    verdict,
    assumptions: asStringArray(parsed['assumptions']),
    answer,
    citations: asStringArray(parsed['citations']),
    missingInfo: asStringArray(parsed['missingInfo']),
    limits,
  };
}

/** Apply citation coverage failure on structured fields (not Markdown regex). */
export function degradeAnswerForCitationWarning(
  payload: JudgeAnswerPayload,
  warning: string,
  requiredChecks: string[],
): JudgeAnswerPayload {
  const note = [
    `Citation coverage incomplete (${warning}).`,
    requiredChecks.length
      ? `Required checks: ${requiredChecks.join(', ')}.`
      : null,
  ]
    .filter(Boolean)
    .join(' ');
  const missingInfo = payload.missingInfo.includes(note)
    ? payload.missingInfo
    : [...payload.missingInfo, note];
  return {
    ...payload,
    verdict: 'Conditional',
    missingInfo,
  };
}

/**
 * Enforce coverage honesty: Confirmed only when regime is guaranteed.
 * insufficient → Insufficient; best_effort → Conditional.
 */
export function enforceVerdictForCoverageRegime(
  payload: JudgeAnswerPayload,
  coverageRegime: CoverageRegime,
): { payload: JudgeAnswerPayload; degraded: boolean } {
  if (payload.verdict !== 'Confirmed') {
    if (
      coverageRegime === 'insufficient' &&
      payload.verdict === 'Conditional'
    ) {
      const note =
        'Coverage regime is insufficient — pipeline could not guarantee catalog checks.';
      const missingInfo = payload.missingInfo.includes(note)
        ? payload.missingInfo
        : [...payload.missingInfo, note];
      return {
        payload: { ...payload, verdict: 'Insufficient', missingInfo },
        degraded: true,
      };
    }
    return { payload, degraded: false };
  }
  if (coverageRegime === 'guaranteed') {
    return { payload, degraded: false };
  }
  if (coverageRegime === 'insufficient') {
    const note =
      'Coverage regime is insufficient — pipeline could not guarantee catalog checks.';
    const missingInfo = payload.missingInfo.includes(note)
      ? payload.missingInfo
      : [...payload.missingInfo, note];
    return {
      payload: { ...payload, verdict: 'Insufficient', missingInfo },
      degraded: true,
    };
  }
  const note =
    'Coverage regime is best_effort — answer uses dynamic seeds/REFERENCES without REQUIRES_CHECK on the path.';
  const missingInfo = payload.missingInfo.includes(note)
    ? payload.missingInfo
    : [...payload.missingInfo, note];
  return {
    payload: { ...payload, verdict: 'Conditional', missingInfo },
    degraded: true,
  };
}

/** Render validated JSON into the Markdown section shape the chat UI splits on. */
export function renderJudgeAnswerMarkdown(payload: JudgeAnswerPayload): string {
  const assumptions =
    payload.assumptions.length > 0
      ? payload.assumptions.map((a) => `- ${a}`).join('\n')
      : '(none)';
  const citations =
    payload.citations.length > 0
      ? payload.citations.map((c) => `- ${c}`).join('\n')
      : '(none)';
  const missing =
    payload.missingInfo.length > 0
      ? payload.missingInfo.map((m) => `- ${m}`).join('\n')
      : '(none)';
  const parts = [
    '## Verdict',
    payload.verdict,
    '## Assumptions',
    assumptions,
    '## Answer',
    payload.answer,
    '## Citations',
    citations,
    '## Missing info',
    missing,
  ];
  if (payload.limits) {
    parts.push('## Limites da resposta', payload.limits);
  }
  return parts.join('\n');
}

function extractJsonObject(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed) {
    throw new AnswerParseError('Empty answer output.');
  }
  if (trimmed.startsWith('{') && trimmed.endsWith('}')) {
    return trimmed;
  }
  const start = trimmed.indexOf('{');
  const end = trimmed.lastIndexOf('}');
  if (start >= 0 && end > start) {
    return trimmed.slice(start, end + 1);
  }
  throw new AnswerParseError('No JSON object found in answer output.');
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
