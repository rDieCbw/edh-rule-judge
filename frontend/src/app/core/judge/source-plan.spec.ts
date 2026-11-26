import { isComboQuestion, planSources } from './source-plan';

describe('planSources', () => {
  it('keeps Spellbook out of pure rules allowlist', () => {
    const plan = planSources('rules');
    expect(plan.toolAllowlist).toContain('search_local_rules');
    expect(plan.toolAllowlist).toContain('get_card_rulings');
    expect(plan.toolAllowlist).not.toContain('search_combos');
    expect(plan.includeSpellbook).toBe(false);
  });

  it('adds Spellbook tools for combo domain', () => {
    const plan = planSources('combo');
    expect(plan.toolAllowlist).toContain('search_combos');
    expect(plan.toolAllowlist).toContain('search_local_rules');
    expect(plan.includeSpellbook).toBe(true);
  });

  it('detects combo questions', () => {
    expect(isComboQuestion('infinite combo with Scepter')).toBe(true);
    expect(isComboQuestion('Como funciona a pilha do Counterspell?')).toBe(
      false,
    );
  });
});
