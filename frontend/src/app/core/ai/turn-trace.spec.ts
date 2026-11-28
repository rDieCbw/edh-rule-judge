import {
  endSpan,
  formatLatencyMs,
  hashText,
  isSpanRunning,
  previewJson,
  runningSpan,
  spanLatencyMs,
  startSpan,
  truncateText,
  TurnTraceBuilder,
  turnWallClockMs,
  type TraceSpan,
} from './turn-trace';

describe('turn-trace helpers', () => {
  it('truncates long text with ellipsis', () => {
    expect(truncateText('short', 10)).toBe('short');
    expect(truncateText('abcdefghijklmnop', 8)).toBe('abcdefg…');
  });

  it('previews JSON safely', () => {
    const preview = previewJson({ a: 1, b: 'x'.repeat(20) }, 40);
    expect(preview.length).toBeLessThanOrEqual(40);
    expect(preview.endsWith('…') || preview.includes('"a"')).toBe(true);
  });

  it('hashes text stably', () => {
    expect(hashText('hello')).toBe(hashText('hello'));
    expect(hashText('hello')).not.toBe(hashText('world'));
  });

  it('start/end span records top-level and detail latency', () => {
    const open = startSpan('input', 'classifying');
    const span = endSpan(open, {
      ok: true,
      summary: 'ok',
      detail: { foo: 1, latencyMs: 999_999 },
    });
    expect(span.name).toBe('input');
    expect(span.ok).toBe(true);
    expect(span.status).toBe('completed');
    expect(span.detail['foo']).toBe(1);
    expect(typeof span.latencyMs).toBe('number');
    expect(span.latencyMs!).toBeLessThan(999_999);
    expect(span.detail['latencyMs']).toBe(span.latencyMs);
  });

  it('runningSpan has no endedAt or latencyMs', () => {
    const open = startSpan('llm_generate_answer', 'generating');
    const span = runningSpan(open, {
      summary: 'Streaming answer…',
      detail: { stream: true },
    });
    expect(isSpanRunning(span)).toBe(true);
    expect(span.endedAt).toBeUndefined();
    expect(span.latencyMs).toBeUndefined();
    expect(spanLatencyMs(span)).toBe(0);
  });

  it('endSpan can override phase on completion', () => {
    const open = startSpan('llm_generate_answer', 'generating');
    const span = endSpan(open, {
      ok: true,
      summary: 'done',
      phase: 'done',
    });
    expect(span.phase).toBe('done');
    expect(span.status).toBe('completed');
  });

  it('spanLatencyMs falls back to detail and wall timestamps', () => {
    const withTop: TraceSpan = {
      id: '1',
      name: 'llm_generate_answer',
      phase: 'done',
      status: 'completed',
      startedAt: '2020-01-01T00:00:00.000Z',
      endedAt: '2020-01-01T00:00:01.000Z',
      latencyMs: 42,
      ok: true,
      summary: 'ok',
      detail: {},
    };
    expect(spanLatencyMs(withTop)).toBe(42);

    const withDetail = {
      ...withTop,
      latencyMs: undefined,
      detail: { latencyMs: 77 },
    };
    expect(spanLatencyMs(withDetail)).toBe(77);

    const withWall = {
      ...withTop,
      latencyMs: undefined,
      detail: {},
    };
    expect(spanLatencyMs(withWall)).toBe(1000);
  });

  it('formatLatencyMs uses ms under 1s and seconds above', () => {
    expect(formatLatencyMs(42)).toBe('42 ms');
    expect(formatLatencyMs(999)).toBe('999 ms');
    expect(formatLatencyMs(1200)).toBe('1.2 s');
    expect(formatLatencyMs(10_500)).toBe('11 s');
  });

  it('turnWallClockMs uses first start to last end', () => {
    const builder = new TurnTraceBuilder('t1', 'c1');
    const a = endSpan(startSpan('input', 'classifying'), {
      ok: true,
      summary: 'a',
    });
    const b = endSpan(startSpan('llm_generate_answer', 'done'), {
      ok: true,
      summary: 'b',
    });
    builder.add({
      ...a,
      startedAt: '2020-01-01T00:00:00.000Z',
      endedAt: '2020-01-01T00:00:00.100Z',
    });
    builder.add({
      ...b,
      startedAt: '2020-01-01T00:00:00.200Z',
      endedAt: '2020-01-01T00:00:01.200Z',
    });
    expect(turnWallClockMs(builder.finish())).toBe(1200);
  });

  it('turnWallClockMs with live extends to now between completed spans', () => {
    const builder = new TurnTraceBuilder('t1', 'c1');
    const a = endSpan(startSpan('input', 'classifying'), {
      ok: true,
      summary: 'a',
    });
    builder.add({
      ...a,
      startedAt: '2020-01-01T00:00:00.000Z',
      endedAt: '2020-01-01T00:00:00.100Z',
    });
    const finished = builder.finish();
    expect(turnWallClockMs(finished)).toBe(100);
    const now = Date.parse('2020-01-01T00:00:02.000Z');
    expect(turnWallClockMs(finished, now, { live: true })).toBe(2000);
  });

  it('TurnTraceBuilder upsert replaces by id', () => {
    const builder = new TurnTraceBuilder('t1', 'c1');
    const open = startSpan('llm_generate_answer', 'generating');
    const running = runningSpan(open, { summary: 'streaming' });
    builder.upsert(running);
    expect(builder.spans).toHaveLength(1);
    expect(isSpanRunning(builder.spans[0]!)).toBe(true);

    const done = endSpan(open, {
      ok: true,
      summary: 'finished',
      phase: 'done',
    });
    builder.upsert(done);
    expect(builder.spans).toHaveLength(1);
    expect(builder.spans[0]!.status).toBe('completed');
    expect(builder.spans[0]!.summary).toBe('finished');
  });

  it('TurnTraceBuilder accumulates spans', () => {
    const builder = new TurnTraceBuilder('t1', 'c1');
    const open = startSpan('intent', 'classifying');
    builder.add(
      endSpan(open, { ok: true, summary: 'rules', detail: { domain: 'rules' } }),
    );
    const finished = builder.finish();
    expect(finished.turnId).toBe('t1');
    expect(finished.spans).toHaveLength(1);
    expect(finished.spans[0]!.name).toBe('intent');
  });
});
