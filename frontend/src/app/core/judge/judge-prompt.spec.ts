import {
  buildClarifyLocalizePrompt,
  buildJudgeSystemPrompt,
  extractCitedSources,
} from './judge-prompt';
import { SOURCE_PRIORITY } from './source-plan';

describe('judge-prompt', () => {
  it('encodes source priority, anti-invention, and detected language', () => {
    const prompt = buildJudgeSystemPrompt({
      language: {
        code: 'es',
        displayName: 'Spanish',
        confidence: 0.9,
      },
      tools: [
        {
          name: 'search_local_rules',
          description: 'local CR',
          domains: ['rules'],
          source: 'local',
          inputSchema: { type: 'object' },
        },
      ],
      assumptions: ['Using current Oracle Text'],
      includeSpellbook: false,
    });
    expect(prompt).toContain('detected: es — Spanish');
    expect(prompt).toContain(SOURCE_PRIORITY.join(' > '));
    expect(prompt).toContain('Never invent');
    expect(prompt).toContain('Confirmed | Conditional | Insufficient');
    expect(prompt).toContain('Do not use Commander Spellbook');
  });

  it('builds a localize prompt for clarifying questions', () => {
    const prompt = buildClarifyLocalizePrompt(
      { code: 'pt', displayName: 'Portuguese', confidence: 0.8 },
      ['What is the exact card name?'],
    );
    expect(prompt).toContain('Portuguese (pt)');
    expect(prompt).toContain('What is the exact card name?');
  });

  it('extracts CR citations from answers', () => {
    const refs = extractCitedSources(
      '## Verdict\nConfirmed\n## Answer\nSee CR 104.3c and CR 100.1a.\n## Citations\n- Oracle: Path to Exile\n',
    );
    expect(refs).toContain('CR 104.3c');
    expect(refs).toContain('CR 100.1a');
    expect(refs.some((r) => r.includes('Path to Exile'))).toBe(true);
  });
});
