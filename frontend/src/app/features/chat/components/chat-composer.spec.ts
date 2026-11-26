import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';

import { ChatComposerComponent } from './chat-composer';

@Component({
  imports: [ChatComposerComponent],
  template: `
    <app-chat-composer
      [draft]="draft"
      (draftChange)="draft = $event"
      (send)="sent = $event"
    />
  `,
})
class HostComponent {
  draft = 'hello';
  sent: string | null = null;
}

describe('ChatComposerComponent', () => {
  it('sends on Enter without Shift', async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const textarea = fixture.nativeElement.querySelector(
      'textarea',
    ) as HTMLTextAreaElement;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }),
    );
    fixture.detectChanges();

    expect(host.sent).toBe('hello');
  });

  it('does not send on Shift+Enter', async () => {
    await TestBed.configureTestingModule({
      imports: [HostComponent],
    }).compileComponents();

    const fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
    const host = fixture.componentInstance;
    const textarea = fixture.nativeElement.querySelector(
      'textarea',
    ) as HTMLTextAreaElement;

    textarea.dispatchEvent(
      new KeyboardEvent('keydown', {
        key: 'Enter',
        shiftKey: true,
        bubbles: true,
      }),
    );
    fixture.detectChanges();

    expect(host.sent).toBeNull();
  });
});
