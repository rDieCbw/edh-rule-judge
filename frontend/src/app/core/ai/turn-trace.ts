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
  | 'entity_resolution'
  | 'mcp_sync'
  | 'rag_status'
  | 'rag_retrieve'
  | 'graph_expand'
  | 'auditor'
  | 'game_state_build'
  | 'game_state_resolve'
  | 'system_prompt'
  | 'llm_decision_reasoning'
  | 'llm_generate_answer'
  | 'tool_call'
  | 'error';

export type TracePhase =
  | 'classifying'
  | 'retrieving'
  | 'reasoning'
  | 'tooling'
  | 'generating'
  | 'done'
  | 'error';

export type TraceSpanStatus = 'running' | 'completed';

export type TraceSpan = {
  id: string;
  parentId?: string;
  name: TraceSpanName;
  phase: TracePhase;
  status: TraceSpanStatus;
  startedAt: string;
  /** Present when status is completed. */
  endedAt?: string;
  /** Wall time from startSpan to endSpan (ms). Present when completed. */
  latencyMs?: number;
  ok: boolean;
  summary: string;
  detail: Record<string, unknown>;
};

export type TurnTrace = {
  turnId: string;
  conversationId: string;
  spans: TraceSpan[];
};

export function isSpanRunning(span: TraceSpan): boolean {
  return span.status === 'running';
}

/** Resolve span duration with fallbacks for older persisted traces. */
export function spanLatencyMs(span: TraceSpan): number {
  if (isSpanRunning(span)) {
    return 0;
  }
  if (typeof span.latencyMs === 'number' && Number.isFinite(span.latencyMs)) {
    return Math.max(0, Math.round(span.latencyMs));
  }
  const fromDetail = span.detail['latencyMs'];
  if (typeof fromDetail === 'number' && Number.isFinite(fromDetail)) {
    return Math.max(0, Math.round(fromDetail));
  }
  if (span.endedAt) {
    const started = Date.parse(span.startedAt);
    const ended = Date.parse(span.endedAt);
    if (Number.isFinite(started) && Number.isFinite(ended) && ended >= started) {
      return Math.round(ended - started);
    }
  }
  return 0;
}

/** Human-readable latency for Flow Trace UI. */
export function formatLatencyMs(ms: number): string {
  const n = Math.max(0, Math.round(ms));
  if (n < 1000) {
    return `${n} ms`;
  }
  const seconds = n / 1000;
  const rounded = seconds >= 10 ? seconds.toFixed(0) : seconds.toFixed(1);
  return `${rounded} s`;
}

/**
 * End-to-end wall-clock for a turn.
 * Uses min(startedAt) → max(endedAt of completed, or now while in progress).
 *
 * @param live When true (turn still streaming), always extend the end to `nowMs`
 *   so the header total keeps ticking between spans — same idea as running-span timers.
 */
export function turnWallClockMs(
  trace: TurnTrace,
  nowMs = Date.now(),
  opts: { live?: boolean } = {},
): number {
  if (trace.spans.length === 0) {
    return 0;
  }
  let minStart = Number.POSITIVE_INFINITY;
  let maxEnd = Number.NEGATIVE_INFINITY;
  let hasRunning = false;
  for (const span of trace.spans) {
    const started = Date.parse(span.startedAt);
    if (Number.isFinite(started)) {
      minStart = Math.min(minStart, started);
    }
    if (isSpanRunning(span)) {
      hasRunning = true;
      continue;
    }
    if (span.endedAt) {
      const ended = Date.parse(span.endedAt);
      if (Number.isFinite(ended)) {
        maxEnd = Math.max(maxEnd, ended);
      }
    }
  }
  if (hasRunning || opts.live) {
    maxEnd = Math.max(maxEnd, nowMs);
  }
  if (!Number.isFinite(minStart) || !Number.isFinite(maxEnd) || maxEnd < minStart) {
    return 0;
  }
  return Math.round(maxEnd - minStart);
}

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

/** In-progress span for live Flow Trace (no endedAt / latencyMs yet). */
export function runningSpan(
  open: OpenTraceSpan,
  opts: {
    summary: string;
    detail?: Record<string, unknown>;
  },
): TraceSpan {
  return {
    id: open.id,
    parentId: open.parentId,
    name: open.name,
    phase: open.phase,
    status: 'running',
    startedAt: open.startedAt,
    ok: true,
    summary: opts.summary,
    detail: { ...(opts.detail ?? {}) },
  };
}

export function endSpan(
  open: OpenTraceSpan,
  opts: {
    ok: boolean;
    summary: string;
    detail?: Record<string, unknown>;
    /** Override phase on completion (e.g. answer → done). */
    phase?: TracePhase;
  },
): TraceSpan {
  const latencyMs = Math.round(performance.now() - open.startedMs);
  return {
    id: open.id,
    parentId: open.parentId,
    name: open.name,
    phase: opts.phase ?? open.phase,
    status: 'completed',
    startedAt: open.startedAt,
    endedAt: new Date().toISOString(),
    latencyMs,
    ok: opts.ok,
    summary: opts.summary,
    // Measured latency wins over any opts.detail.latencyMs.
    detail: {
      ...(opts.detail ?? {}),
      latencyMs,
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

  /** Replace existing span by id, or append. */
  upsert(span: TraceSpan): TraceSpan {
    const idx = this.spans.findIndex((s) => s.id === span.id);
    if (idx >= 0) {
      this.spans[idx] = span;
    } else {
      this.spans.push(span);
    }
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
