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
        startedAt: '2026-01-01T00:00:00.000Z',
        endedAt: '2026-01-01T00:00:00.010Z',
        ok: true,
        summary: 'User message received',
        detail: { messageLength: 12 },
      },
      {
        id: 's2',
        name: 'intent',
        phase: 'classifying',
        startedAt: '2026-01-01T00:00:00.010Z',
        endedAt: '2026-01-01T00:00:00.020Z',
        ok: true,
        summary: 'Intent rules',
        detail: { domain: 'rules' },
      },
    ],
  };

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TurnTracePanelComponent],
    }).compileComponents();
    fixture = TestBed.createComponent(TurnTracePanelComponent);
  });

  it('renders span count and export actions when expanded', () => {
    fixture.componentRef.setInput('trace', sample);
    fixture.detectChanges();

    const root = fixture.nativeElement as HTMLElement;
    expect(root.textContent).toContain('Flow Trace');
    expect(root.textContent).toContain('2 spans');

    const toggle = root.querySelector('button');
    toggle?.click();
    fixture.detectChanges();

    expect(root.textContent).toContain('input');
    expect(root.textContent).toContain('intent');
    expect(root.textContent).toContain('Copy JSON');
    expect(root.textContent).toContain('Download JSON');
  });
});
