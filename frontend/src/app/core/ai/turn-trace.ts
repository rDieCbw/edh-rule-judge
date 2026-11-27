/**
 * Canonical Flow Trace span names for the judge turn pipeline.
 * When adding a pipeline stage, add a name here and emit a TraceSpan.
 */
export type TraceSpanName =
  | 'input'
  | 'language'
  | 'ambiguity'
  | 'intent'
  | 'entity_extract'
  | 'mcp_sync'
  | 'rag_status'
  | 'rag_retrieve'
  | 'system_prompt'
  | 'llm_generate'
  | 'tool_call'
  | 'answer'
  | 'error';

export type TracePhase =
  | 'classifying'
  | 'retrieving'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error';

export type TraceSpan = {
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  startedAt: string;
  endedAt: string;
  ok: boolean;
  summary: string;
  detail: Record<string, unknown>;
};

export type TurnTrace = {
  turnId: string;
  conversationId: string;
  spans: TraceSpan[];
};

export const TRACE_PREVIEW_CHARS = 240;
export const TRACE_JSON_PREVIEW_CHARS = 800;

export function truncateText(
  value: string,
  max = TRACE_PREVIEW_CHARS,
): string {
  if (value.length <= max) {
    return value;
  }
  return `${value.slice(0, Math.max(0, max - 1))}…`;
}

export function previewJson(
  value: unknown,
  max = TRACE_JSON_PREVIEW_CHARS,
): string {
  try {
    return truncateText(JSON.stringify(value), max);
  } catch {
    return truncateText(String(value), max);
  }
}

/** Simple non-crypto fingerprint for prompt identity in traces. */
export function hashText(value: string): string {
  let hash = 2166136261;
  for (let i = 0; i < value.length; i += 1) {
    hash ^= value.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return (hash >>> 0).toString(16).padStart(8, '0');
}

export type OpenTraceSpan = {
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  startedAt: string;
  startedMs: number;
};

export function startSpan(
  name: TraceSpanName,
  phase: TracePhase,
  parentId?: string,
): OpenTraceSpan {
  return {
    id: crypto.randomUUID(),
    parentId,
    name,
    phase,
    startedAt: new Date().toISOString(),
    startedMs: performance.now(),
  };
}

export function endSpan(
  open: OpenTraceSpan,
  opts: {
    ok: boolean;
    summary: string;
    detail?: Record<string, unknown>;
  },
): TraceSpan {
  return {
    id: open.id,
    parentId: open.parentId,
    name: open.name,
    phase: open.phase,
    startedAt: open.startedAt,
    endedAt: new Date().toISOString(),
    ok: opts.ok,
    summary: opts.summary,
    detail: {
      latencyMs: Math.round(performance.now() - open.startedMs),
      ...(opts.detail ?? {}),
    },
  };
}

export class TurnTraceBuilder {
  readonly spans: TraceSpan[] = [];

  constructor(
    readonly turnId: string,
    readonly conversationId: string,
  ) {}

  add(span: TraceSpan): TraceSpan {
    this.spans.push(span);
    return span;
  }

  finish(): TurnTrace {
    return {
      turnId: this.turnId,
      conversationId: this.conversationId,
      spans: [...this.spans],
    };
  }
}
