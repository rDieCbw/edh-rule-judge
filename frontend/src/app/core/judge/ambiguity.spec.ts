import {
  ambiguityFromClassify,
  extractKeywordAbilityLexiconFromResearch,
  parseAmbiguityVsPlanResult,
  reconcileAssumptionsWithGroundedKeywords,
  rejectImpossibleCombatRoleAssumptions,
} from './ambiguity';

describe('ambiguityFromClassify', () => {
  it('copies structured classify fields without lexical heuristics', () => {
    const result = ambiguityFromClassify({
      needsClarify: true,
      questions: ['What is the exact card name?'],
      assumptions: ['Assuming CR unless stated otherwise.'],
    });
    expect(result.needsClarify).toBe(true);
    expect(result.questions).toEqual(['What is the exact card name?']);
    expect(result.assumptions).toHaveLength(1);
  });

  it('returns empty lists when classify says no clarify', () => {
    const result = ambiguityFromClassify({
      needsClarify: false,
      questions: [],
      assumptions: [],
    });
    expect(result.needsClarify).toBe(false);
    expect(result.questions).toEqual([]);
  });
});

describe('parseAmbiguityVsPlanResult', () => {
  it('requires questions or missingSlots when needsClarify is true', () => {
    const empty = parseAmbiguityVsPlanResult(
      JSON.stringify({ needsClarify: true, questions: [], missingSlots: [] }),
    );
    expect(empty.needsClarify).toBe(false);

    const withSlot = parseAmbiguityVsPlanResult(
      JSON.stringify({
        needsClarify: true,
        questions: ['Who controls the blocker?'],
        missingSlots: ['blocker_controller'],
        assumptions: [],
      }),
    );
    expect(withSlot.needsClarify).toBe(true);
    expect(withSlot.missingSlots).toEqual(['blocker_controller']);
  });

  it('rejects impossible both-attacking-and-defending assumptions', () => {
    const parsed = parseAmbiguityVsPlanResult(
      JSON.stringify({
        needsClarify: false,
        questions: [],
        missingSlots: [],
        assumptions: [
          'The two creatures are both attacking and defending.',
        ],
      }),
    );
    expect(parsed.needsClarify).toBe(true);
    expect(parsed.missingSlots).toEqual(
      expect.arrayContaining(['attacker_identity', 'blocker_identity']),
    );
    expect(parsed.assumptions).toEqual([]);
  });
});

describe('rejectImpossibleCombatRoleAssumptions', () => {
  it('is idempotent when already clarified', () => {
    const once = rejectImpossibleCombatRoleAssumptions({
      needsClarify: false,
      questions: [],
      assumptions: ['Both creatures are attacking and blocking.'],
      missingSlots: [],
    });
    const twice = rejectImpossibleCombatRoleAssumptions(once);
    expect(twice.needsClarify).toBe(true);
    expect(twice.missingSlots).toEqual(
      expect.arrayContaining(['attacker_identity', 'blocker_identity']),
    );
  });
});

describe('reconcileAssumptionsWithGroundedKeywords', () => {
  const lexicon = [
    'haste',
    'first strike',
    'deathtouch',
    'double strike',
    'flying',
  ];

  it('replaces ungrounded haste with grounded first strike', () => {
    const result = reconcileAssumptionsWithGroundedKeywords(
      ['attacker having haste and the blocker having deathtouch'],
      {
        groundedCanonicals: ['first strike', 'deathtouch'],
        abilityLexicon: lexicon,
      },
    );
    expect(result.assumptions).toHaveLength(1);
    expect(result.assumptions[0]!.toLowerCase()).toContain('first strike');
    expect(result.assumptions[0]!.toLowerCase()).toContain('deathtouch');
    expect(result.assumptions[0]!.toLowerCase()).not.toContain('haste');
    expect(result.replaced.some((r) => r.from === 'haste' && r.to === 'first strike')).toBe(
      true,
    );
  });

  it('is a no-op when grounded canonicals are empty', () => {
    const input = ['attacker having haste'];
    const result = reconcileAssumptionsWithGroundedKeywords(input, {
      groundedCanonicals: [],
      abilityLexicon: lexicon,
    });
    expect(result.assumptions).toEqual(input);
    expect(result.replaced).toEqual([]);
  });

  it('is idempotent when assumptions already match grounded keywords', () => {
    const once = reconcileAssumptionsWithGroundedKeywords(
      ['attacker having first strike and the blocker having deathtouch'],
      {
        groundedCanonicals: ['first strike', 'deathtouch'],
        abilityLexicon: lexicon,
      },
    );
    const twice = reconcileAssumptionsWithGroundedKeywords(once.assumptions, {
      groundedCanonicals: ['first strike', 'deathtouch'],
      abilityLexicon: lexicon,
    });
    expect(twice.assumptions).toEqual(once.assumptions);
    expect(twice.replaced).toEqual([]);
  });
});

describe('extractKeywordAbilityLexiconFromResearch', () => {
  it('reads keyword-abilities catalog data', () => {
    const lexicon = extractKeywordAbilityLexiconFromResearch([
      {
        name: 'get_catalog',
        args: { name: 'keyword-abilities' },
        ok: true,
        result: { object: 'catalog', data: ['Haste', 'First strike', 'Deathtouch'] },
      },
    ]);
    expect(lexicon).toEqual(['haste', 'first strike', 'deathtouch']);
  });
});
