import { auditRuleCoverage, deriveCoverageRegime } from './rules-auditor';
import type { RulesGraphDocument, RulesGraphNode } from './rules-graph.types';

const nodes = (refs: string[]): RulesGraphNode[] =>
  refs.map((ruleRef) => ({
    ruleRef,
    text: `${ruleRef} body with enough text for a sentence.`,
    parentRef: null,
    subrules: [],
    references: ruleRef === '702.7' ? ['510.4'] : [],
    overrides: [],
    layer: null,
  }));

const graphWith = (
  ruleSet: RulesGraphNode[],
  edges: RulesGraphDocument['edges'],
): RulesGraphDocument => ({
  crVersion: 'test',
  nodes: ruleSet,
  edges,
  byKeyword: {},
});

describe('auditRuleCoverage', () => {
  it('returns complete when seeds and first-level refs are present', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7', '702.7b', '510.4']),
      glossaryRuleIds: ['702.7'],
      budgetHit: false,
      round: 1,
    });
    expect(result.audit.coverage).toBe('complete');
    expect(result.audit.reason).toBe('complete');
  });

  it('parent_seed_covered_by_child', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7b', '510.4']),
      glossaryRuleIds: ['702.7'],
      budgetHit: false,
      round: 1,
    });
    expect(result.audit.gaps).not.toContain('702.7');
    expect(result.audit.coverage).toBe('complete');
  });

  it('ref_needs_hint_not_gap', () => {
    const candidates = nodes(['704.5', '702.4b']);
    const graph = graphWith(
      [
        ...candidates,
        {
          ruleRef: '702.158',
          text: 'Unrelated keyword ability about something else.',
          parentRef: null,
          subrules: [],
          references: [],
          overrides: [],
          layer: null,
        },
      ],
      [
        {
          from: '704.5',
          to: '702.158',
          type: 'REFERENCES',
          granularity: 'rule',
        },
      ],
    );
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['702.4b'],
      budgetHit: false,
      round: 1,
      graph,
      reachByRef: { '704.5': 'requires_check', '702.4b': 'seed' },
      hints: { queryText: 'double strike combat' },
    });
    expect(result.audit.gaps).not.toContain('702.158');
  });

  it('phantom_ref_not_gap', () => {
    const candidates = nodes(['704.5', '702.4b']);
    const graph = graphWith(candidates, [
      {
        from: '704.5',
        to: '704.5aa',
        type: 'REFERENCES',
        granularity: 'rule',
      },
    ]);
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['702.4b'],
      budgetHit: false,
      round: 1,
      graph,
      reachByRef: { '704.5': 'requires_check', '702.4b': 'seed' },
    });
    expect(result.audit.gaps).not.toContain('704.5aa');
  });

  it('returns gaps when REQUIRES_CHECK target is not in graph at all', () => {
    const candidates = nodes(['510.4']);
    const graph = graphWith(candidates, [
      {
        from: '510.4',
        to: '704.5f',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
    ]);
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['510.4'],
      budgetHit: false,
      round: 1,
      graph,
    });
    expect(result.audit.coverage).toBe('gaps');
    expect(result.audit.gaps).toContain('704.5f');
  });

  it('resurrects REQUIRES_CHECK target from graph nodes', () => {
    const candidates = nodes(['510.4', '702.4b']);
    const graph = graphWith(
      [...candidates, ...nodes(['704.5f'])],
      [
        {
          from: '510.4',
          to: '704.5f',
          type: 'REQUIRES_CHECK',
          granularity: 'rule',
        },
      ],
    );
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['510.4'],
      budgetHit: false,
      round: 1,
      graph,
    });
    expect(result.finalRuleSet.map((n) => n.ruleRef)).toContain('704.5f');
    expect(result.audit.coverage).toBe('complete');
  });

  it('marks undecidable + pathological_state for complexity class 706+613', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['706.2', '613.1', '510.4']),
      glossaryRuleIds: ['706.2', '613.1'],
      budgetHit: false,
      round: 1,
    });
    expect(result.audit.coverage).toBe('undecidable');
    expect(result.audit.scope).toBe('global');
    expect(result.audit.coverageRegime).toBe('insufficient');
    expect(result.audit.insufficientReason).toBe('pathological_state');
  });

  it('marks guaranteed when REQUIRES_CHECK targets are present', () => {
    const candidates = nodes(['510.4', '704.5f']);
    const graph = graphWith(candidates, [
      {
        from: '510.4',
        to: '704.5f',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
    ]);
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['510.4'],
      budgetHit: false,
      round: 1,
      graph,
    });
    expect(result.audit.coverage).toBe('complete');
    expect(result.audit.coverageRegime).toBe('guaranteed');
    expect(result.audit.catalogCoverage.applicableRequiresChecks).toContain(
      '704.5f',
    );
  });

  it('keeps REQUIRES_CHECK source nodes through relevance prune', () => {
    const filler = Array.from({ length: 12 }, (_, i) => `900.${i}`);
    const candidates = nodes(['510.4', '704.5f', ...filler]);
    const graph = graphWith(candidates, [
      {
        from: '510.4',
        to: '704.5f',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
    ]);
    const result = auditRuleCoverage({
      ruleSet: candidates,
      glossaryRuleIds: ['704.5f'],
      budgetHit: false,
      round: 1,
      graph,
      maxRelevantRules: 3,
      reachByRef: {
        '510.4': 'ref_from_seed',
        '704.5f': 'requires_check',
      },
    });
    const refs = result.finalRuleSet.map((n) => n.ruleRef);
    expect(refs).toContain('510.4');
    expect(refs).toContain('704.5f');
    expect(
      result.auditorDroppedRefs.some((d) => d.ref === '510.4'),
    ).toBe(false);
  });

  it('marks guaranteed with zero REQUIRES_CHECK when clean', () => {
    const result = auditRuleCoverage({
      ruleSet: nodes(['702.7', '702.7b', '510.4']),
      glossaryRuleIds: ['702.7'],
      budgetHit: false,
      round: 1,
    });
    expect(result.audit.coverage).toBe('complete');
    expect(result.audit.coverageRegime).toBe('guaranteed');
    expect(result.audit.insufficientReason).toBeUndefined();
  });

  it('marks best_effort catalog_gap when gaps remain', () => {
    const derived = deriveCoverageRegime({
      gaps: ['704.5f'],
      catalog: {
        applicableRequiresChecks: ['704.5f'],
        present: [],
        missing: ['704.5f'],
      },
    });
    expect(derived.coverageRegime).toBe('best_effort');
    expect(derived.coverageCause).toBe('catalog_gap');
    expect(derived.insufficientReason).toBeUndefined();
  });

  it('marks insufficient when complexity_class pathology is set', () => {
    const derived = deriveCoverageRegime({
      gaps: [],
      catalog: {
        applicableRequiresChecks: [],
        present: [],
        missing: [],
      },
      pathological: true,
    });
    expect(derived.coverageRegime).toBe('insufficient');
    expect(derived.insufficientReason).toBe('pathological_state');
  });
});
