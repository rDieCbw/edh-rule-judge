import type { DetectedLanguage } from '../ai/contracts';

export type { DetectedLanguage };

/** Resolve a human-readable language name via Intl (no hardcoded language lists). */
export function languageDisplayName(code: string): string {
  if (code === 'und' || !code) {
    return 'undetermined';
  }
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'language' });
    return display.of(code) ?? code;
  } catch {
    return code;
  }
}

export function undeterminedLanguage(): DetectedLanguage {
  return { code: 'und', displayName: 'undetermined', confidence: 0 };
}
