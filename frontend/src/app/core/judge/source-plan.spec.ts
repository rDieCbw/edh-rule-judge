import { intersectToolAllowlist, SOURCE_PRIORITY } from './source-plan';

describe('source-plan', () => {
  it('exposes source priority order', () => {
    expect(SOURCE_PRIORITY[0]).toBe('comprehensive_rules');
  });

  it('intersects requested tools with live inventory only', () => {
    expect(
      intersectToolAllowlist(
        ['search_local_rules', 'invented', 'search_combos'],
        ['search_local_rules', 'get_card', 'search_combos'],
      ),
    ).toEqual(['search_local_rules', 'search_combos']);
  });
});
