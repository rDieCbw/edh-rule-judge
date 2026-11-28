import {
  buildClassifyPrompt,
  buildCitationsExtractPrompt,
  buildClarifyLocalizePrompt,
  buildJudgeSystemPrompt,
  SOURCE_PRIORITY,
} from './judge-prompt';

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
          domains: ['judge'],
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
    expect(prompt).toContain(
      'Write exactly one of: Confirmed, Conditional, Insufficient.',
    );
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

  it('builds a classify prompt with corpora and no tool subset', () => {
    const prompt = buildClassifyPrompt({
      message: 'How does the stack work?',
      availableCorpora: ['comprehensive_rules'],
    });
    expect(prompt).not.toContain('availableTools');
    expect(prompt).toContain('availableCorpora');
    expect(prompt).toContain('comprehensive_rules');
    expect(prompt).toContain('How does the stack work?');
  });

  it('builds a citations extract prompt from the answer body', () => {
    const prompt = buildCitationsExtractPrompt('## Citations\n- CR 100.1a\n');
    expect(prompt).toContain('CR 100.1a');
    expect(prompt).toContain('Return ONLY JSON');
  });
});
