import type { TraceSpan, TurnTrace } from '../../../core/ai';

import { assistantWaitLabel } from './assistant-wait-label';

function span(
  name: TraceSpan['name'],
  status: TraceSpan['status'],
): TraceSpan {
  return {
    id: name + status,
    name,
    phase: 'classifying',
    status,
    startedAt: new Date().toISOString(),
    summary: name,
    ok: status === 'completed',
    detail: {},
  };
}

function trace(...spans: TraceSpan[]): TurnTrace {
  return { turnId: 't1', conversationId: 'c1', spans };
}

describe('assistantWaitLabel', () => {
  it('defaults to understanding with empty trace', () => {
    expect(assistantWaitLabel(null)).toBe('Understanding the user input…');
    expect(assistantWaitLabel(trace())).toBe('Understanding the user input…');
  });

  it('uses understanding while intent is running', () => {
    expect(
      assistantWaitLabel(
        trace(span('input', 'completed'), span('intent', 'running')),
      ),
    ).toBe('Understanding the user input…');
  });

  it('uses gathering for RAG / tool research', () => {
    expect(
      assistantWaitLabel(
        trace(span('intent', 'completed'), span('rag_retrieve', 'running')),
      ),
    ).toBe('Gathering information…');
    expect(
      assistantWaitLabel(
        trace(span('tool_call', 'running')),
      ),
    ).toBe('Gathering information…');
  });

  it('uses searching the library for llm_decision_reasoning', () => {
    expect(
      assistantWaitLabel(
        trace(
          span('system_prompt', 'completed'),
          span('llm_decision_reasoning', 'running'),
        ),
      ),
    ).toBe('Searching the library…');
  });

  it('uses Writing the answer for llm_generate_answer', () => {
    expect(
      assistantWaitLabel(
        trace(
          span('system_prompt', 'completed'),
          span('llm_generate_answer', 'running'),
        ),
      ),
    ).toBe('Writing the answer…');
  });

  it('prefers the running span over a later completed sibling', () => {
    expect(
      assistantWaitLabel(
        trace(
          span('llm_decision_reasoning', 'running'),
          span('tool_call', 'completed'),
        ),
      ),
    ).toBe('Searching the library…');
  });
});
