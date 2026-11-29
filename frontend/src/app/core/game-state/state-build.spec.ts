import { combatDamageTwoStepsFixture } from './fixtures/combat-damage-two-steps';
import { validateGameState } from './game-state.schema';
import {
  buildGameStateDeterministic,
  gameStateContractKeys,
  oracleFromScryfall,
  parseGameStateBuildResult,
} from './state-build';

describe('state-build', () => {
  it('oracleFromScryfall maps keywords as data', () => {
    const oracle = oracleFromScryfall({
      id: 'abc',
      name: 'Example',
      type_line: 'Creature — Human',
      keywords: ['Double strike', 'Haste'],
      power: '2',
      toughness: '2',
    });
    expect(oracle.keywords).toEqual(['Double strike', 'Haste']);
    expect(oracle.scryfallId).toBe('abc');
  });

  it('fixture satisfies contract keys for state-fill alignment', () => {
    const keys = gameStateContractKeys(combatDamageTwoStepsFixture);
    expect(keys).toContain('combat');
    expect(keys).toContain('objects');
    expect(validateGameState(combatDamageTwoStepsFixture).ok).toBe(true);
  });

  it('parseGameStateBuildResult accepts fixture JSON', () => {
    const raw = JSON.stringify(combatDamageTwoStepsFixture);
    const built = parseGameStateBuildResult(raw);
    expect(built.validationOk).toBe(true);
    expect(built.state.combat?.attackers.length).toBe(1);
  });

  it('deterministic build validates', () => {
    const built = buildGameStateDeterministic({
      questionGoal: { kind: 'general', summary: 'test' },
      cards: [{ name: 'Bear', type_line: 'Creature — Bear', power: '2', toughness: '2' }],
    });
    expect(built.validationOk).toBe(true);
  });
});
