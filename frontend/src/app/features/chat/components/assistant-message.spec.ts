import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';

import { AssistantMessageComponent } from './assistant-message';

describe('AssistantMessageComponent thinking collapse', () => {
  let fixture: ComponentFixture<AssistantMessageComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [AssistantMessageComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(AssistantMessageComponent);
  });

  function setInputs(text: string, streaming: boolean): void {
    fixture.componentRef.setInput('text', text);
    fixture.componentRef.setInput('streaming', streaming);
    fixture.detectChanges();
  }

  it('shows streaming prose in Answer when there are no think tags', () => {
    setInputs('still writing about first strike', true);
    expect(fixture.componentInstance.thinkingStreaming()).toBe(false);
    expect(fixture.componentInstance.parts().answer).toContain(
      'still writing about first strike',
    );
    expect(fixture.nativeElement.textContent).toContain('still writing');
  });

  it('auto-opens thinking while streaming into a think block', () => {
    setInputs('<think>\nstill reasoning about first strike', true);
    expect(fixture.componentInstance.thinkingOpen()).toBe(true);
    expect(fixture.componentInstance.thinkingStreaming()).toBe(true);
    expect(fixture.nativeElement.textContent).toContain('still reasoning');
  });

  it('keeps thinking collapsed after user collapses during think stream', () => {
    setInputs('<think>\nstill reasoning about first strike', true);
    expect(fixture.componentInstance.thinkingOpen()).toBe(true);

    const toggle = fixture.debugElement.query(By.css('button[aria-expanded]'));
    toggle.triggerEventHandler('click', null);
    fixture.detectChanges();

    expect(fixture.componentInstance.thinkingOpen()).toBe(false);
    expect(fixture.nativeElement.textContent).not.toContain('still reasoning');

    setInputs('<think>\nstill reasoning about first strike — more tokens', true);
    expect(fixture.componentInstance.thinkingOpen()).toBe(false);
    expect(fixture.nativeElement.textContent).not.toContain('more tokens');
  });

  it('hides thinking spinner once answer section exists', () => {
    setInputs('## Answer\nDone.', true);
    expect(fixture.componentInstance.thinkingStreaming()).toBe(false);
  });

  it('shows stage wait label before Thinking tokens arrive', () => {
    fixture.componentRef.setInput('text', '');
    fixture.componentRef.setInput('streaming', true);
    fixture.componentRef.setInput('trace', {
      turnId: 't1',
      conversationId: 'c1',
      spans: [
        {
          id: '1',
          name: 'llm_decision_reasoning',
          phase: 'tooling',
          status: 'running',
          startedAt: new Date().toISOString(),
          summary: 'Deciding…',
          ok: false,
          detail: {},
        },
      ],
    });
    fixture.detectChanges();
    expect(fixture.componentInstance.waitLabel()).toBe(
      'Searching the library…',
    );
    expect(fixture.nativeElement.textContent).toContain(
      'Searching the library…',
    );
  });

  it('shows Writing the answer wait when Answer is empty during llm_generate_answer', () => {
    fixture.componentRef.setInput('text', '');
    fixture.componentRef.setInput('streaming', true);
    fixture.componentRef.setInput('trace', {
      turnId: 't1',
      conversationId: 'c1',
      spans: [
        {
          id: '1',
          name: 'llm_generate_answer',
          phase: 'generating',
          status: 'running',
          startedAt: new Date().toISOString(),
          summary: 'Streaming judge answer…',
          ok: false,
          detail: { purpose: 'answer', stream: true },
        },
      ],
    });
    fixture.detectChanges();

    expect(fixture.componentInstance.parts().answer).toBe('');
    expect(fixture.componentInstance.waitLabel()).toBe('Writing the answer…');
    expect(fixture.nativeElement.textContent).toContain('Writing the answer…');
  });

  it('appends streaming prose into Answer during llm_generate_answer', () => {
    fixture.componentRef.setInput(
      'text',
      'Checking first strike and deathtouch interactions.',
    );
    fixture.componentRef.setInput('streaming', true);
    fixture.detectChanges();

    expect(fixture.componentInstance.parts().thinking).toBeNull();
    expect(fixture.componentInstance.parts().answer).toContain(
      'Checking first strike',
    );
    expect(fixture.nativeElement.textContent).toContain('Checking first strike');
  });
});
