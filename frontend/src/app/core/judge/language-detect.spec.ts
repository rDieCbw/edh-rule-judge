import {
  languageDisplayName,
  normalizeLanguageCode,
  undeterminedLanguage,
} from './language-detect';

describe('language-detect helpers', () => {
  it('resolves display names via Intl', () => {
    expect(languageDisplayName('pt').toLowerCase()).toContain('portuguese');
    expect(languageDisplayName('en').toLowerCase()).toContain('english');
  });

  it('returns undetermined for und/empty', () => {
    expect(languageDisplayName('und')).toBe('undetermined');
    expect(undeterminedLanguage()).toEqual({
      code: 'und',
      displayName: 'undetermined',
      confidence: 0,
    });
  });

  it('normalizes ISO 639-2 por to pt for glossary', () => {
    expect(normalizeLanguageCode('por')).toBe('pt');
    expect(normalizeLanguageCode('POR')).toBe('pt');
    expect(normalizeLanguageCode('pt-BR')).toBe('pt');
    expect(normalizeLanguageCode('eng')).toBe('en');
    expect(normalizeLanguageCode('und')).toBe('und');
  });
});
