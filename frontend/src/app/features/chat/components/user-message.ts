import { Component, input } from '@angular/core';

@Component({
  selector: 'app-user-message',
  template: `
    <div class="flex justify-end">
      <div
        class="max-w-[min(100%,36rem)] rounded-2xl rounded-br-md bg-[var(--app-accent)] px-4 py-3 text-sm leading-relaxed text-white shadow-sm"
      >
        <p class="m-0 whitespace-pre-wrap">{{ text() }}</p>
      </div>
    </div>
  `,
})
export class UserMessageComponent {
  readonly text = input.required<string>();
}
