import type { DetectedLanguage } from '../ai/contracts';

export type { DetectedLanguage };

/**
 * Map common ISO 639-2/B|T codes → ISO 639-1 used by glossary locales.
 * Models sometimes emit `por` despite prompts asking for 639-1.
 */
const ISO639_2_TO_1: Readonly<Record<string, string>> = {
  por: 'pt',
  eng: 'en',
  spa: 'es',
  fra: 'fr',
  fre: 'fr',
  deu: 'de',
  ger: 'de',
  ita: 'it',
  jpn: 'ja',
  kor: 'ko',
  zho: 'zh',
  chi: 'zh',
  rus: 'ru',
};

/**
 * Normalize a language tag to glossary-friendly ISO 639-1 when possible.
 * Accepts `pt`, `pt-BR`, `por`, `POR`, etc.
 */
export function normalizeLanguageCode(code: string | null | undefined): string {
  if (!code || !code.trim()) {
    return 'und';
  }
  const raw = code.trim().toLowerCase().replace(/_/g, '-');
  if (raw === 'und' || raw === 'unknown' || raw === 'null') {
    return 'und';
  }
  const primary = raw.split('-')[0] ?? raw;
  if (primary.length === 2) {
    return primary;
  }
  return ISO639_2_TO_1[primary] ?? primary;
}

/** Resolve a human-readable language name via Intl (no hardcoded language lists). */
export function languageDisplayName(code: string): string {
  const normalized = normalizeLanguageCode(code);
  if (normalized === 'und') {
    return 'undetermined';
  }
  try {
    const display = new Intl.DisplayNames(['en'], { type: 'language' });
    return display.of(normalized) ?? normalized;
  } catch {
    return normalized;
  }
}

export function undeterminedLanguage(): DetectedLanguage {
  return { code: 'und', displayName: 'undetermined', confidence: 0 };
}
