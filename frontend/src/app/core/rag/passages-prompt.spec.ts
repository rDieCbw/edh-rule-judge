import {
  mergeSystemWithPassages,
  passagesToSystemMessage,
} from './passages-prompt';

describe('passagesToSystemMessage', () => {
  it('includes official rule refs for citation', () => {
    const message = passagesToSystemMessage([
      {
        id: '104.3c',
        ruleRef: '104.3c',
        text: '104.3c. Draw from empty library loses.',
        score: 0.9,
      },
    ]);
    expect(message.role).toBe('system');
    expect(message.content).toContain('CR 104.3c');
    expect(message.content).toContain('Cite official rule identifiers');
  });

  it('handles empty retrieval', () => {
    const message = passagesToSystemMessage([]);
    expect(message.content).toContain('No rule passages were retrieved');
  });
});

describe('mergeSystemWithPassages', () => {
  it('keeps a single combined system body', () => {
    const merged = mergeSystemWithPassages('JUDGE', 'PASSAGES');
    expect(merged).toContain('JUDGE');
    expect(merged).toContain('PASSAGES');
    expect(merged).toContain('---');
  });
});
