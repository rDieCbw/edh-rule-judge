import { Component, HostListener, signal } from '@angular/core';

@Component({
  selector: 'app-shell',
  host: {
    class: 'block h-dvh',
  },
  template: `
    <div class="relative flex h-full overflow-hidden bg-[var(--app-bg)] text-[var(--app-fg)]">
      @if (mobileOpen()) {
        <button
          type="button"
          class="fixed inset-0 z-30 bg-black/40 md:hidden"
          aria-label="Close sidebar"
          (click)="mobileOpen.set(false)"
        ></button>
      }

      <div
        class="z-40 h-full shrink-0 transition-transform md:relative md:translate-x-0"
        [class.fixed]="true"
        [class.inset-y-0]="true"
        [class.left-0]="true"
        [class.-translate-x-full]="!mobileOpen() && isMobile()"
        [class.translate-x-0]="mobileOpen() || !isMobile()"
        [class.md:static]="true"
      >
        <ng-content select="[sidebar]" />
      </div>

      <div class="flex min-w-0 flex-1 flex-col">
        <div class="flex items-center gap-2 border-b border-[var(--app-border)] px-3 py-2 md:hidden">
          <button
            type="button"
            class="rounded-lg border border-[var(--app-border)] px-3 py-1.5 text-sm"
            (click)="mobileOpen.set(true)"
          >
            Menu
          </button>
          <span class="font-[family-name:var(--font-brand)] text-lg font-semibold"
            >Magic AI</span
          >
        </div>
        <ng-content select="[main]" />
      </div>
    </div>
  `,
})
export class AppShellComponent {
  readonly mobileOpen = signal(false);
  private readonly mobile = signal(
    typeof window !== 'undefined' ? window.innerWidth < 768 : false,
  );

  isMobile(): boolean {
    return this.mobile();
  }

  @HostListener('window:resize')
  onResize(): void {
    const narrow = window.innerWidth < 768;
    this.mobile.set(narrow);
    if (!narrow) {
      this.mobileOpen.set(false);
    }
  }

  closeMobile(): void {
    this.mobileOpen.set(false);
  }
}
