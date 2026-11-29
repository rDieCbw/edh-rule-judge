# `frontend/src/app/features/chat/components/chat-composer.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `busy` ← `ChatComposerComponent.submit`
- `disabled` ← `ChatComposerComponent.submit`
- `draft` ← `ChatComposerComponent.submit`
- `emit` ← `ChatComposerComponent.submit`
- `focus` ← `ChatComposerComponent.focus`
- `inputEl` ← `ChatComposerComponent.focus`
- `preventDefault` ← `ChatComposerComponent.onKeydown`
- `submit` ← `ChatComposerComponent.onKeydown`
- `trim` ← `ChatComposerComponent.submit`

## Symbols

### `ChatComposerComponent`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/components/chat-composer.ts:10`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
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
})`
- **Called by:** see module reverse index / flow diagrams

### `ChatComposerComponent.focus`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-composer.ts:65`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.inputEl()`, `this.inputEl()?.nativeElement.focus()`
- **Called by:** `ChatComposerComponent.focus`

### `ChatComposerComponent.onKeydown`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-composer.ts:69`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `event`: `KeyboardEvent`
- **Returns:** `void`
- **Calls:** `event.preventDefault()`, `this.submit()`
- **Called by:** see module reverse index / flow diagrams

### `ChatComposerComponent.submit`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/components/chat-composer.ts:80`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.busy()`, `this.disabled()`, `this.draft()`, `this.draft().trim()`, `this.send.emit()`
- **Called by:** `ChatComposerComponent.onKeydown`
