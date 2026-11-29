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

/** LLM output when Rules Engine already answered — chronology is composed outside. */
export type JudgeGlossPayload = {
  verdict: VerdictValue;
  assumptions: string[];
  gloss: string;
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

/** Schema when engineAnswered — LLM explains WHY only (no combat chronology). */
export function glossJsonSchema(): string {
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: [
      'verdict',
      'assumptions',
      'gloss',
      'citations',
      'missingInfo',
    ],
    properties: {
      verdict: { type: 'string', enum: [...VERDICTS] },
      assumptions: { type: 'array', items: { type: 'string' } },
      gloss: { type: 'string' },
      citations: { type: 'array', items: { type: 'string' } },
      missingInfo: { type: 'array', items: { type: 'string' } },
      limits: { type: 'string' },
    },
  });
}

/** Compact enrichment schema — engine owns verdict/chronology. */
export type ExplanationOutput = {
  explanation: string;
  citations: string[];
  limitations: string[];
};

export function explanationJsonSchema(): string {
  return JSON.stringify({
    type: 'object',
    additionalProperties: false,
    required: ['explanation', 'citations', 'limitations'],
    properties: {
      explanation: { type: 'string' },
      citations: { type: 'array', items: { type: 'string' } },
      limitations: { type: 'array', items: { type: 'string' } },
    },
  });
}

export function parseExplanationOutput(raw: string): ExplanationOutput {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AnswerParseError('Explanation output is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new AnswerParseError('Explanation output must be a JSON object.');
  }
  const explanation =
    typeof parsed['explanation'] === 'string'
      ? parsed['explanation'].trim()
      : typeof parsed['gloss'] === 'string'
        ? parsed['gloss'].trim()
        : '';
  if (!explanation) {
    throw new AnswerParseError('Explanation body is empty.');
  }
  return {
    explanation,
    citations: asStringArray(parsed['citations']),
    limitations: asStringArray(parsed['limitations']),
  };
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

/** Parse gloss-only JSON (engineAnswered path). */
export function parseGlossResult(raw: string): JudgeGlossPayload {
  const text = extractJsonObject(raw);
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new AnswerParseError('Gloss output is not valid JSON.');
  }
  if (!isRecord(parsed)) {
    throw new AnswerParseError('Gloss output must be a JSON object.');
  }
  const verdictRaw =
    typeof parsed['verdict'] === 'string' ? parsed['verdict'].trim() : '';
  const verdict =
    VERDICTS.find((v) => v.toLowerCase() === verdictRaw.toLowerCase()) ?? null;
  if (!verdict) {
    throw new AnswerParseError(`Invalid verdict: ${verdictRaw || '(empty)'}`);
  }
  const glossRaw =
    typeof parsed['gloss'] === 'string'
      ? parsed['gloss'].trim()
      : typeof parsed['answer'] === 'string'
        ? parsed['answer'].trim()
        : '';
  if (!glossRaw) {
    throw new AnswerParseError('Gloss body is empty.');
  }
  const limits =
    typeof parsed['limits'] === 'string' && parsed['limits'].trim()
      ? parsed['limits'].trim()
      : undefined;
  return {
    verdict,
    assumptions: asStringArray(parsed['assumptions']),
    gloss: glossRaw,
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
 * Enforce explanation-coverage honesty vs engine authority.
 * When engineAnswered: documentary gaps never demote Confirmed / never Insufficient;
 * partial explanation is recorded in missingInfo (hypothesis overlay may still force Conditional later).
 * When not engine-answered: insufficient → Insufficient; best_effort → Conditional.
 * Confirmed only when regime is guaranteed (unless engineAnswered).
 */
export function enforceVerdictForCoverageRegime(
  payload: JudgeAnswerPayload,
  coverageRegime: CoverageRegime,
  opts?: { engineAnswered?: boolean },
): { payload: JudgeAnswerPayload; degraded: boolean } {
  const engineAnswered = opts?.engineAnswered === true;
  const citationNote =
    'Explanation citation coverage is incomplete — the calculated resolution still stands; missingInfo lists omitted rule pins.';

  if (engineAnswered) {
    const withNote = (verdict: JudgeAnswerPayload['verdict']) => {
      const missingInfo = payload.missingInfo.includes(citationNote)
        ? payload.missingInfo
        : [...payload.missingInfo, citationNote];
      return {
        payload: { ...payload, verdict, missingInfo },
        degraded: true as const,
      };
    };

    if (payload.verdict === 'Insufficient') {
      // Mechanics are engine-confirmed; Insufficient is reserved for undecidable/no-trail cases.
      return withNote('Confirmed');
    }
    if (
      coverageRegime === 'insufficient' ||
      coverageRegime === 'best_effort'
    ) {
      if (payload.verdict === 'Confirmed') {
        // Keep Confirmed; explanation is partial only.
        return withNote('Confirmed');
      }
      if (payload.verdict === 'Conditional') {
        return withNote('Conditional');
      }
    }
    return { payload, degraded: false };
  }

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

const ANSWER_SECTION_HEADING =
  /^##\s+(Verdict|Assumptions|Answer|Citations|Missing info|Limites da resposta|Response limits)\s*$/im;

/**
 * Parse streamed judge Markdown (## Verdict …) into a structured payload.
 * Throws AnswerParseError when Verdict or Answer sections are missing/invalid.
 */
export function markdownToJudgePayload(markdown: string): JudgeAnswerPayload {
  const text = (markdown ?? '').trim();
  if (!text) {
    throw new AnswerParseError('Answer Markdown is empty.');
  }

  const sections = splitMarkdownSections(text);
  const verdictRaw = (sections['Verdict'] ?? '').trim().split('\n')[0]?.trim() ?? '';
  const verdict =
    VERDICTS.find((v) => v.toLowerCase() === verdictRaw.toLowerCase()) ?? null;
  if (!verdict) {
    throw new AnswerParseError(`Invalid verdict: ${verdictRaw || '(empty)'}`);
  }
  const answer = (sections['Answer'] ?? '').trim();
  if (!answer) {
    throw new AnswerParseError('Answer body is empty.');
  }
  const limitsRaw =
    sections['Limites da resposta'] ?? sections['Response limits'] ?? '';
  const limits = limitsRaw.trim() ? limitsRaw.trim() : undefined;
  const citations = parseBulletOrCrLines(sections['Citations'] ?? '');
  return {
    verdict,
    assumptions: parseBulletLines(sections['Assumptions'] ?? ''),
    answer,
    citations,
    missingInfo: parseBulletLines(sections['Missing info'] ?? ''),
    limits,
  };
}

/** Split assistant buffer into Thinking preamble vs structured Markdown. */
export function splitThinkingAndAnswerMarkdown(raw: string): {
  thinking: string;
  answerMarkdown: string;
} {
  const trimmed = (raw ?? '').trim();
  if (!trimmed) {
    return { thinking: '', answerMarkdown: '' };
  }
  const match = trimmed.match(ANSWER_SECTION_HEADING);
  if (!match || match.index === undefined) {
    return { thinking: trimmed, answerMarkdown: '' };
  }
  return {
    thinking: trimmed.slice(0, match.index).trim(),
    answerMarkdown: trimmed.slice(match.index).trim(),
  };
}

function splitMarkdownSections(text: string): Record<string, string> {
  const lines = text.split('\n');
  const out: Record<string, string> = {};
  let current: string | null = null;
  const buf: string[] = [];
  const flush = (): void => {
    if (current) {
      out[current] = buf.join('\n').trim();
    }
    buf.length = 0;
  };
  for (const line of lines) {
    const heading = line.match(
      /^##\s+(Verdict|Assumptions|Answer|Citations|Missing info|Limites da resposta|Response limits)\s*$/i,
    );
    if (heading) {
      flush();
      current = heading[1]!;
      // Normalize casing for known keys
      if (/^verdict$/i.test(current)) current = 'Verdict';
      else if (/^assumptions$/i.test(current)) current = 'Assumptions';
      else if (/^answer$/i.test(current)) current = 'Answer';
      else if (/^citations$/i.test(current)) current = 'Citations';
      else if (/^missing info$/i.test(current)) current = 'Missing info';
      else if (/^limites da resposta$/i.test(current))
        current = 'Limites da resposta';
      else if (/^response limits$/i.test(current)) current = 'Response limits';
      continue;
    }
    if (current) {
      buf.push(line);
    }
  }
  flush();
  return out;
}

function parseBulletLines(block: string): string[] {
  const lines = block
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  if (lines.length === 1 && /^(none|\(none\))$/i.test(lines[0]!)) {
    return [];
  }
  return lines.map((l) => l.replace(/^[-*]\s+/, '').trim()).filter(Boolean);
}

function parseBulletOrCrLines(block: string): string[] {
  const items = parseBulletLines(block);
  const found: string[] = [];
  const seen = new Set<string>();
  for (const item of items) {
    const cr = item.match(/\bCR\s+([0-9]+(?:\.[0-9]+[a-z]?)?)\b/i);
    const normalized = cr ? `CR ${cr[1]}` : item;
    if (!seen.has(normalized)) {
      seen.add(normalized);
      found.push(normalized);
    }
  }
  return found;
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

/** Replace the ## Citations block so Markdown matches the canonical citation list. */
export function replaceJudgeCitationsMarkdown(
  markdown: string,
  citations: string[],
): string {
  const block =
    citations.length > 0
      ? citations.map((c) => `- ${c}`).join('\n')
      : '(none)';
  const replaced = markdown.replace(
    /## Citations\n[\s\S]*?(?=\n## |\s*$)/,
    `## Citations\n${block}\n`,
  );
  if (replaced !== markdown) {
    return replaced.trimEnd();
  }
  if (!markdown.includes('## Citations')) {
    return `${markdown.trimEnd()}\n## Citations\n${block}`;
  }
  return markdown;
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
