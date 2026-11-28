import { ComponentFixture, TestBed } from '@angular/core/testing';

import type { TurnTrace } from '../../../core/ai';
import { TurnTracePanelComponent } from './turn-trace-panel';

describe('TurnTracePanelComponent', () => {
  let fixture: ComponentFixture<TurnTracePanelComponent>;

  const sample: TurnTrace = {
    turnId: 'turn-1',
    conversationId: 'c1',
    spans: [
      {
        id: 's1',
        name: 'input',
        phase: 'classifying',
        status: 'completed',
        startedAt: '2026-01-01T00:00:00.000Z',
        endedAt: '2026-01-01T00:00:00.010Z',
        latencyMs: 10,
        ok: true,
        summary: 'User message received',
        detail: { messageLength: 12, latencyMs: 10 },
      },
      {
        id: 's-tool',
        name: 'tool_call',
        phase: 'tooling',
        status: 'completed',
        startedAt: '2026-01-01T00:00:00.020Z',
        endedAt: '2026-01-01T00:00:00.120Z',
        latencyMs: 100,
        ok: true,
        summary: 'Tool lookup_glossary ok',
        detail: { name: 'lookup_glossary', ok: true, latencyMs: 100 },
      },
      {
        id: 's-run',
        name: 'llm_generate_answer',
        phase: 'generating',
        status: 'running',
        startedAt: new Date(Date.now() - 250).toISOString(),
        ok: true,
        summary: 'Streaming answer…',
        detail: { stream: true, purpose: 'answer' },
      },
      {
        id: 's2',
        name: 'intent',
        phase: 'classifying',
        status: 'completed',
        startedAt: '2026-01-01T00:00:00.010Z',
        endedAt: '2026-01-01T00:00:01.210Z',
        latencyMs: 1200,
        ok: true,
        summary: 'Intent judge',
        detail: { domain: 'judge', latencyMs: 1200 },
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TurnTracePanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TurnTracePanelComponent);
  });

  it('is expanded by default and shows span names, tool label, and running marker', () => {
    fixture.componentRef.setInput('trace', sample);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Data flow');
    expect(root.textContent).toContain('4 spans');
    // Expanded by default — no need to click the header
    expect(root.textContent).toContain('input');
    expect(root.textContent).toContain('intent');
    expect(root.textContent).toContain('tool_call · lookup_glossary');
    expect(root.textContent).toContain('ok');
    expect(root.textContent).toContain('Streaming answer…');
    // Running span shows a live ms/s counter (not bare "…")
    expect(root.textContent).toMatch(/\d+\s(ms|s)/);
    expect(root.textContent).toContain('10 ms');
    expect(root.textContent).toContain('1.2 s');
    expect(root.textContent).toContain('Copy JSON');

    // Open a span — one Copy for the whole span object
    const spanToggle = root.querySelectorAll('li > button')[0] as
      | HTMLButtonElement
      | undefined;
    spanToggle?.click();
    fixture.detectChanges();
    expect(root.textContent).toContain('"messageLength"');
    expect(
      Array.from(root.querySelectorAll('button')).some(
        (b) => b.textContent?.trim() === 'Copy',
      ),
    ).toBe(true);
  });

  it('keeps wall-clock total live while live=true even without a running span', () => {
    const completedOnly: TurnTrace = {
      turnId: 'turn-live',
      conversationId: 'c1',
      spans: [
        {
          id: 's1',
          name: 'input',
          phase: 'classifying',
          status: 'completed',
          startedAt: new Date(Date.now() - 800).toISOString(),
          endedAt: new Date(Date.now() - 700).toISOString(),
          latencyMs: 100,
          ok: true,
          summary: 'User message received',
          detail: { latencyMs: 100 },
        },
      ],
    };
    fixture.componentRef.setInput('trace', completedOnly);
    fixture.componentRef.setInput('live', true);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    // Live total extends past the completed span end (~800ms+), not stuck at 100 ms.
    const match = root.textContent?.match(
      /Data flow · 1 span\s*·\s*([\d.]+)\s(ms|s)/,
    );
    expect(match).toBeTruthy();
    const value = Number(match![1]);
    const unit = match![2];
    const ms = unit === 's' ? value * 1000 : value;
    expect(ms).toBeGreaterThan(500);
  });
});
