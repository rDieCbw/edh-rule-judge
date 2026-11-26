import {
  endSpan,
  hashText,
  previewJson,
  startSpan,
  truncateText,
  TurnTraceBuilder,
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

  it('start/end span records latency and detail', () => {
    const open = startSpan('input', 'classifying');
    const span = endSpan(open, {
      ok: true,
      summary: 'ok',
      detail: { foo: 1 },
    });
    expect(span.name).toBe('input');
    expect(span.ok).toBe(true);
    expect(span.detail['foo']).toBe(1);
    expect(typeof span.detail['latencyMs']).toBe('number');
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
