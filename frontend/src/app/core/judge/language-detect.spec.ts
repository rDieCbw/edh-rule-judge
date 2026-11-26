import { detectLanguage } from './language-detect';
import { SAMPLE_QUESTIONS } from './fixtures/sample-questions';

describe('detectLanguage (tinyld)', () => {
  it('detects Portuguese, English, and Spanish samples', () => {
    const pt = SAMPLE_QUESTIONS.find((q) => q.id === 'pt-path-ephemerate')!;
    const en = SAMPLE_QUESTIONS.find((q) => q.id === 'en-empty-library')!;
    const es = SAMPLE_QUESTIONS.find((q) => q.id === 'es-counterspell')!;

    expect(detectLanguage(pt.text).code).toBe('pt');
    expect(detectLanguage(en.text).code).toBe('en');
    expect(detectLanguage(es.text).code).toBe('es');
  });

  it('returns undetermined for tiny inputs', () => {
    const result = detectLanguage('hi');
    expect(result.code).toBe('und');
    expect(result.confidence).toBe(0);
  });

  it('provides a display name for known codes', () => {
    const result = detectLanguage(
      'What happens when a player draws from an empty library?',
    );
    expect(result.displayName.toLowerCase()).toContain('english');
  });
});
