import { auditRuleCoverage } from './rules-auditor';
import type { RulesGraphNode } from './rules-graph.types';

const nodes = (refs: string[]): RulesGraphNode[] =>
  refs.map((ruleRef) => ({
    ruleRef,
    text: ruleRef,
    parentRef: null,
    subrules: [],
    references: ruleRef === '702.7' ? ['510.4'] : [],
    overrides: [],
    layer: null,
  }));

describe('auditRuleCoverage', () => {
  it('returns complete when seeds and first-level refs are present', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7', '702.7b', '510.4']),
      glossaryRuleIds: ['702.7'],
      budgetHit: false,
      round: 1,
    });
    expect(result.coverage).toBe('complete');
    expect(result.reason).toBe('complete');
    expect(result.regime).toBe('local');
  });

  it('keeps local complete with budget_pruned when budgetHit alone', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7', '510.4']),
      glossaryRuleIds: ['702.7'],
      budgetHit: true,
      pruned: true,
      round: 1,
    });
    expect(result.coverage).toBe('complete');
    expect(result.reason).toBe('budget_pruned');
    expect(result.regime).toBe('local');
  });

  it('returns gaps for missing references', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7']),
      glossaryRuleIds: ['702.7'],
      budgetHit: false,
      round: 1,
    });
    expect(result.coverage).toBe('gaps');
    expect(result.gaps).toContain('510.4');
    expect(result.reason).toBe('genuine_gap');
    expect(result.regime).toBe('local');
  });

  it('marks undecidable global for complexity class 706+613', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['706.2', '613.1', '510.4']),
      glossaryRuleIds: ['706.2', '613.1'],
      budgetHit: false,
      round: 1,
    });
    expect(result.coverage).toBe('undecidable');
    expect(result.reason).toBe('complexity_class');
    expect(result.regime).toBe('global');
  });
});
