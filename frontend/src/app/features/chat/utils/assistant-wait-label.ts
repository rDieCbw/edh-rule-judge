import type { TraceSpan, TraceSpanName, TurnTrace } from '../../../core/ai';

/** Early pipeline: classify / extract what the user asked. */
const UNDERSTANDING_NAMES = new Set<TraceSpanName>([
  'input',
  'mcp_sync',
  'intent',
  'language',
  'ambiguity',
  'entity_extract',
  'entity_resolution',
]);

/** Research / RAG / graph / tools that fetch context. */
const GATHERING_NAMES = new Set<TraceSpanName>([
  'rag_status',
  'rag_retrieve',
  'graph_expand',
  'auditor',
  'system_prompt',
  'tool_call',
]);

/**
 * Human wait copy while the assistant bubble has no Thinking/Answer text yet.
 * Driven by the latest running (or last) Flow Trace span.
 */
export function assistantWaitLabel(
  trace: TurnTrace | null | undefined,
): string {
  const focus = focusSpan(trace?.spans ?? []);
  if (!focus) {
    return 'Understanding the user input…';
  }
  if (focus.name === 'llm_decision_reasoning') {
    return 'Searching the library…';
  }
  if (focus.name === 'llm_generate_answer') {
    return 'Writing the answer…';
  }
  if (GATHERING_NAMES.has(focus.name)) {
    return 'Gathering information…';
  }
  if (UNDERSTANDING_NAMES.has(focus.name)) {
    return 'Understanding the user input…';
  }
  return 'Gathering information…';
}

function focusSpan(spans: readonly TraceSpan[]): TraceSpan | undefined {
  for (let i = spans.length - 1; i >= 0; i -= 1) {
    const span = spans[i]!;
    if (span.status === 'running') {
      return span;
    }
  }
  return spans.length > 0 ? spans[spans.length - 1] : undefined;
}
