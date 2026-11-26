import {
  Component,
  ElementRef,
  viewChild,
  input,
  output,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Button } from 'primeng/button';
import { Textarea } from 'primeng/textarea';

@Component({
  selector: 'app-chat-composer',
  imports: [Button, FormsModule, Textarea],
  template: `
    <div
      class="border-t border-[var(--app-border)] bg-[var(--app-bg)]/90 px-4 py-3 backdrop-blur"
    >
      <div class="mx-auto flex w-full max-w-[48rem] items-end gap-2">
        <textarea
          #inputEl
          pTextarea
          class="min-h-[3rem] flex-1 resize-none"
          rows="2"
          [placeholder]="placeholder()"
          [ngModel]="draft()"
          (ngModelChange)="draftChange.emit($event)"
          (keydown)="onKeydown($event)"
          [disabled]="disabled() || busy()"
          [autoResize]="true"
        ></textarea>
        @if (busy()) {
          <p-button
            icon="pi pi-stop"
            severity="danger"
            [rounded]="true"
            (onClick)="stop.emit()"
            aria-label="Stop"
          />
        } @else {
          <p-button
            icon="pi pi-send"
            [rounded]="true"
            (onClick)="submit()"
            [disabled]="disabled() || !draft().trim()"
            aria-label="Send"
          />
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
