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
      'Output format (streamed Markdown — no JSON, no private reasoning, no think-tag wrappers)',
    );
    expect(prompt).toContain('## Verdict');
    expect(prompt).toContain(
      'exactly one of Confirmed, Conditional, Insufficient',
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

  it('injects AUTHORITATIVE RESOLUTION and omits interpretation plan when engineAnswered', () => {
    const prompt = buildJudgeSystemPrompt({
      language: { code: 'en', displayName: 'English', confidence: 1 },
      tools: [],
      assumptions: [],
      includeSpellbook: false,
      coverageRegime: 'insufficient',
      insufficientReason: 'pathological_state',
      engineAnswered: true,
      interpretationPlan: {
        steps: [
          { label: 'Apply 702.4', ruleRefs: ['702.4'] },
          { label: 'Check 704.5g', ruleRefs: ['704.5g'] },
        ],
        phases: [
          {
            id: 'combat',
            label: 'Combat',
            steps: [{ label: 'Apply 702.4', ruleRefs: ['702.4'] }],
          },
        ],
      },
    });
    expect(prompt).toContain('AUTHORITATIVE RESOLUTION RESULT');
    expect(prompt).toContain('Never treat citation incompleteness');
    expect(prompt).toContain('MAY emit verdict Confirmed');
    expect(prompt).toContain('Zero damage assignments');
    expect(prompt).toContain('CR 509.1h');
    expect(prompt).toContain('CR 510.1c');
    expect(prompt).toContain('plain-prose explanation');
    expect(prompt).toContain('Explain WHY the recorded chronology');
    expect(prompt).toContain('Do NOT list damage amounts');
    expect(prompt).not.toContain('return ONLY a JSON object');
    expect(prompt).not.toContain('Optional private reasoning');
    expect(prompt).not.toContain('think-tag wrappers BEFORE');
    expect(prompt).not.toContain('MUST emit verdict Insufficient');
    expect(prompt).not.toContain(
      'MUST emit verdict Conditional (not Insufficient)',
    );
    expect(prompt).not.toContain('Apply 702.4');
    expect(prompt).not.toContain('Phased interpretation plan');
    expect(prompt).not.toContain(
      'answer: ordered resolution steps (what happens when)',
    );
  });

  it('omits private reasoning instructions for non-engine Markdown answers', () => {
    const prompt = buildJudgeSystemPrompt({
      language: { code: 'en', displayName: 'English', confidence: 1 },
      tools: [],
      assumptions: [],
      includeSpellbook: false,
      coverageRegime: 'guaranteed',
    });
    expect(prompt).toContain('## Verdict');
    expect(prompt).toContain('no think-tag wrappers');
    expect(prompt).not.toContain('Optional private reasoning');
  });
});
