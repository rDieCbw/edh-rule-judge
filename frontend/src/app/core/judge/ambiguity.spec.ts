import {
  ambiguityFromClassify,
  parseAmbiguityVsPlanResult,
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
