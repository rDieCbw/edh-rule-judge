import {
  Component,
  ElementRef,
  viewChild,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-chat-composer',
  imports: [FormsModule],
  template: `
    <div
      class="border-t border-[var(--app-border)] bg-[var(--app-bg)]/90 px-4 py-3 backdrop-blur"
    >
      <div class="mx-auto flex w-full max-w-[48rem] items-end gap-2">
        <textarea
          #inputEl
          class="app-input min-h-[3rem] flex-1"
          rows="2"
          [placeholder]="placeholder()"
          [ngModel]="draft()"
          (ngModelChange)="draftChange.emit($event)"
          (keydown)="onKeydown($event)"
          [disabled]="disabled() || busy()"
        ></textarea>
        @if (busy()) {
          <button
            type="button"
            class="app-btn app-btn--danger app-btn--round"
            (click)="stop.emit()"
            aria-label="Stop"
          >
            ■
          </button>
        } @else {
          <button
            type="button"
            class="app-btn app-btn--round"
            (click)="submit()"
            [disabled]="disabled() || !draft().trim()"
            aria-label="Send"
          >
            →
          </button>
        }
      </div>
    </div>
  `,
})
export class ChatComposerComponent {
  readonly draft = input('');
  readonly busy = input(false);
  readonly disabled = input(false);
  readonly placeholder = input('Ask a rules question…');

  readonly draftChange = output<string>();
  readonly send = output<string>();
  readonly stop = output<void>();

  private readonly inputEl =
    viewChild<ElementRef<HTMLTextAreaElement>>('inputEl');

  focus(): void {
    this.inputEl()?.nativeElement.focus();
  }

  protected onKeydown(event: KeyboardEvent): void {
    if (event.key !== 'Enter') {
      return;
    }
    if (event.shiftKey) {
      return;
    }
    event.preventDefault();
    this.submit();
  }

  protected submit(): void {
    const text = this.draft().trim();
    if (!text || this.disabled() || this.busy()) {
      return;
    }
    this.send.emit(text);
  }
}
