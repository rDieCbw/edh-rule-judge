import {
  buildClassifyPrompt,
  buildCitationsExtractPrompt,
  buildClarifyLocalizePrompt,
  buildJudgeSystemPrompt,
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

  it('builds a classify prompt with live inventory', () => {
    const prompt = buildClassifyPrompt({
      message: 'How does the stack work?',
      availableTools: ['search_local_rules'],
      availableCorpora: ['comprehensive_rules'],
    });
    expect(prompt).toContain('availableTools');
    expect(prompt).toContain('search_local_rules');
    expect(prompt).toContain('How does the stack work?');
  });

  it('builds a citations extract prompt from the answer body', () => {
    const prompt = buildCitationsExtractPrompt('## Citations\n- CR 100.1a\n');
    expect(prompt).toContain('CR 100.1a');
    expect(prompt).toContain('Return ONLY JSON');
  });
});
