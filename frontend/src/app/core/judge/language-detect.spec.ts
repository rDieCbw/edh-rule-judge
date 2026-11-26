import { languageDisplayName, undeterminedLanguage } from './language-detect';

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
});
