import { detectAll } from 'tinyld';

export type DetectedLanguage = {
  /** ISO 639-1 from tinyld, or `und` when unknown. */
  code: string;
  displayName: string;
  confidence: number;
};

const MIN_ACCURACY = 0.15;

/**
 * Universal language ID via tinyld (no PT/EN token lists).
 */
export function detectLanguage(text: string): DetectedLanguage {
  const trimmed = text.trim();
  if (trimmed.length < 3) {
    return undetermined();
  }

  const ranked = detectAll(trimmed);
  const top = ranked[0];
  if (!top?.lang || top.accuracy < MIN_ACCURACY) {
    return undetermined();
  }

  return {
    code: top.lang,
    displayName: languageDisplayName(top.lang),
    confidence: top.accuracy,
  };
}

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

function undetermined(): DetectedLanguage {
  return { code: 'und', displayName: 'undetermined', confidence: 0 };
}
