import {
  buildFallbackInterpretationPlan,
  buildInterpretationPlanFromTrail,
  expandRulesClosure,
  formatClosurePassagesWithRefs,
  partitionRuleTiers,
} from './graph-expand';
import type { RulesGraphDocument } from './rules-graph.types';

/** Structural fixture — ids are arbitrary, not domain policy. */
function fixtureGraph(): RulesGraphDocument {
  return {
    crVersion: 'test',
    byKeyword: {},
    nodes: [
      {
        ruleRef: 'S',
        text: 'Seed keyword ability about alpha.',
        parentRef: null,
        subrules: ['S.b'],
        references: ['R1'],
        overrides: [],
        layer: null,
        nodeKind: 'keyword',
      },
      {
        ruleRef: 'S.b',
        text: 'Child of seed about alpha timing.',
        parentRef: 'S',
        subrules: [],
        references: ['R2'],
        overrides: [],
        layer: null,
        nodeKind: 'keyword',
      },
      {
        ruleRef: 'R1',
        text: 'Direct reference from seed about alpha resolution.',
        parentRef: null,
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'rule',
      },
      {
        ruleRef: 'R2',
        text: 'Deep reference about beta-only topic with unique_beta_token.',
        parentRef: null,
        subrules: [],
        references: ['R3'],
        overrides: [],
        layer: null,
        nodeKind: 'rule',
      },
      {
        ruleRef: 'R3',
        text: 'Peripheral chain about gamma.',
        parentRef: null,
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'rule',
      },
      {
        ruleRef: 'SEC',
        text: 'Section root.',
        parentRef: null,
        subrules: ['SEC.1'],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'section',
      },
      {
        ruleRef: 'SEC.1',
        text: 'Section child.',
        parentRef: 'SEC',
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'rule',
      },
    ],
    edges: [
      { from: 'S', to: 'S.b', type: 'PART_OF', granularity: 'rule' },
      { from: 'S', to: 'R1', type: 'REFERENCES', granularity: 'rule' },
      { from: 'S.b', to: 'R2', type: 'REFERENCES', granularity: 'rule' },
      { from: 'R2', to: 'R3', type: 'REFERENCES', granularity: 'rule' },
      { from: 'SEC', to: 'SEC.1', type: 'PART_OF', granularity: 'rule' },
    ],
  };
}

describe('expandRulesClosure relevance tiers', () => {
  it('keeps PART_OF and seed REFERENCES; drops deep REFERENCES without hint', () => {
    const result = expandRulesClosure(fixtureGraph(), ['S'], undefined, {
      queryText: 'how does alpha work?',
      englishCanonicals: ['alpha'],
    });
    const refs = result.ruleSet.map((n) => n.ruleRef);
    expect(refs).toEqual(expect.arrayContaining(['S', 'S.b', 'R1']));
    // R2 is REFERENCES from PART_OF(seed) → allowed as ref_from_seed
    expect(refs).toContain('R2');
    // R3 is REFERENCES→REFERENCES without hint overlap → dropped
    expect(refs).not.toContain('R3');
    expect(result.reachByRef['R3']).toBeUndefined();
  });

  it('includes deep REFERENCES when target text overlaps hints', () => {
    const result = expandRulesClosure(fixtureGraph(), ['S'], undefined, {
      queryText: 'unique_beta_token question',
      englishCanonicals: ['unique_beta_token'],
    });
    const refs = result.ruleSet.map((n) => n.ruleRef);
    expect(refs).toContain('R2');
    // R2→R3 still needs overlap on R3 text ("gamma") — without it, R3 stays out
    expect(refs).not.toContain('R3');
  });

  it('includes peripheral chain when deep target matches hints', () => {
    const graph = fixtureGraph();
    graph.nodes = graph.nodes.map((n) =>
      n.ruleRef === 'R3'
        ? { ...n, text: 'Peripheral about unique_beta_token continuation.' }
        : n,
    );
    const result = expandRulesClosure(graph, ['S'], undefined, {
      queryText: 'unique_beta_token',
      englishCanonicals: ['unique_beta_token'],
    });
    expect(result.ruleSet.map((n) => n.ruleRef)).toContain('R3');
    expect(result.reachByRef['R3']).toBe('ref_peripheral');
  });

  it('does not fan-out PART_OF from a section seed', () => {
    const result = expandRulesClosure(fixtureGraph(), ['SEC']);
    expect(result.ruleSet.map((n) => n.ruleRef)).toEqual(['SEC']);
  });

  it('does not relevance-prune or set budgetHit on full traversal', () => {
    const result = expandRulesClosure(
      fixtureGraph(),
      ['S'],
      undefined,
      { queryText: 'alpha', englishCanonicals: ['alpha'] },
    );
    expect(result.ruleSet.map((n) => n.ruleRef)).toContain('S');
    expect(result.budgetHit).toBe(false);
    expect(result.pruned).toBe(false);
    expect(result.droppedRefs).toEqual([]);
  });

  it('returns full reachable REFERENCES fan-out without truncation', () => {
    const many = Array.from({ length: 50 }, (_, i) => `9.${i}`);
    const graph = fixtureGraph();
    graph.nodes.push(
      ...many.map((ruleRef) => ({
        ruleRef,
        text: `Child ${ruleRef} body with enough text.`,
        parentRef: null as string | null,
        subrules: [] as string[],
        references: [] as string[],
        overrides: [] as string[],
        layer: null as string | null,
        nodeKind: 'rule' as const,
      })),
    );
    graph.edges.push(
      ...many.map((to) => ({
        from: 'S',
        to,
        type: 'REFERENCES' as const,
        granularity: 'rule' as const,
      })),
    );
    const result = expandRulesClosure(graph, ['S']);
    expect(result.budgetHit).toBe(false);
    expect(result.ruleSet.length).toBeGreaterThanOrEqual(many.length);
    for (const ref of many) {
      expect(result.ruleSet.map((n) => n.ruleRef)).toContain(ref);
    }
  });

  it('always follows REQUIRES_CHECK edges', () => {
    const graph = fixtureGraph();
    graph.nodes.push({
      ruleRef: '704.5f',
      text: 'Creature with lethal damage is destroyed.',
      parentRef: '704.5',
      subrules: [],
      references: [],
      overrides: [],
      layer: null,
      nodeKind: 'rule',
    });
    graph.edges.push({
      from: 'S.b',
      to: '704.5f',
      type: 'REQUIRES_CHECK',
      granularity: 'rule',
    });
    const result = expandRulesClosure(graph, ['S']);
    expect(result.ruleSet.map((n) => n.ruleRef)).toContain('704.5f');
    expect(result.reachByRef['704.5f']).toBe('requires_check');
  });

  it('formats closure with seeds first', () => {
    const closure = expandRulesClosure(fixtureGraph(), ['S'], undefined, {
      englishCanonicals: ['alpha'],
    });
    const { injectedRuleRefs, text } = formatClosurePassagesWithRefs(
      closure.ruleSet,
      600,
      { seeds: ['S'], reachByRef: closure.reachByRef },
    );
    expect(injectedRuleRefs[0]).toBe('S');
    expect(text).toContain('CR S:');
  });

  it('builds interpretation steps from expansion trail', () => {
    const closure = expandRulesClosure(fixtureGraph(), ['S']);
    const plan = buildFallbackInterpretationPlan(
      ['S'],
      closure.ruleSet,
      [],
      closure.expansionTrail,
    );
    expect(plan.steps.length).toBeGreaterThanOrEqual(1);
    expect(plan.steps[0]?.label).toMatch(/^Apply /);
    expect(plan.steps.some((s) => s.ruleRefs.includes('S'))).toBe(true);
  });

  it('orders REQUIRES_CHECK in a phase immediately after the anchor apply', () => {
    const graph = fixtureGraph();
    graph.nodes.push({
      ruleRef: '704.5f',
      text: 'Creature with lethal damage is destroyed.',
      parentRef: '704.5',
      subrules: [],
      references: [],
      overrides: [],
      layer: null,
      nodeKind: 'rule',
    });
    graph.edges.push({
      from: 'S.b',
      to: '704.5f',
      type: 'REQUIRES_CHECK',
      granularity: 'rule',
    });
    const closure = expandRulesClosure(graph, ['S']);
    const plan = buildInterpretationPlanFromTrail(
      closure.expansionTrail,
      ['S'],
      closure.ruleSet,
    );
    expect(plan.phases.length).toBeGreaterThanOrEqual(1);
    const partIdx = plan.steps.findIndex((s) =>
      s.label.includes('Apply S.b in context of'),
    );
    const checkIdx = plan.steps.findIndex((s) =>
      s.label.startsWith('After S.b, check'),
    );
    expect(partIdx).toBeGreaterThanOrEqual(0);
    expect(checkIdx).toBeGreaterThan(partIdx);
  });

  it('does not PART_OF-fan-out children of a REQUIRES_CHECK target', () => {
    const graph = fixtureGraph();
    graph.nodes.push(
      {
        ruleRef: '704.5',
        text: 'State-based actions.',
        parentRef: null,
        subrules: ['704.5f', '704.5u'],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'rule',
      },
      {
        ruleRef: '704.5f',
        text: 'Lethal damage.',
        parentRef: '704.5',
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'subrule',
      },
      {
        ruleRef: '704.5u',
        text: 'Unrelated SBA.',
        parentRef: '704.5',
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
        nodeKind: 'subrule',
      },
    );
    graph.edges.push(
      {
        from: 'S.b',
        to: '704.5',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      {
        from: 'S.b',
        to: '704.5f',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      { from: '704.5', to: '704.5f', type: 'PART_OF', granularity: 'rule' },
      { from: '704.5', to: '704.5u', type: 'PART_OF', granularity: 'rule' },
    );
    const result = expandRulesClosure(graph, ['S']);
    const refs = result.ruleSet.map((n) => n.ruleRef);
    expect(refs).toContain('704.5');
    expect(refs).toContain('704.5f');
    expect(refs).not.toContain('704.5u');
    expect(
      result.expansionTrail.some(
        (t) => t.skipped && t.reason === 'requires_check_part_of_blocked',
      ),
    ).toBe(true);
  });

  it('never truncates pinned REQUIRES_CHECK refs from inject', () => {
    const nodes = [
      {
        ruleRef: '702.158',
        text: 'A'.repeat(400),
        parentRef: null,
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
      },
      {
        ruleRef: '704.5f',
        text: 'Lethal damage destroys the creature. ' + 'B'.repeat(800),
        parentRef: null,
        subrules: [],
        references: [],
        overrides: [],
        layer: null,
      },
    ];
    const { injectedRuleRefs, pinOverflow } = formatClosurePassagesWithRefs(
      nodes,
      40,
      {
        seeds: ['702.158'],
        reachByRef: {
          '702.158': 'seed',
          '704.5f': 'requires_check',
        },
        pinRefs: ['704.5f'],
      },
    );
    expect(injectedRuleRefs).toContain('704.5f');
    expect(pinOverflow).toBe(true);
  });

  it('partitions core vs peripheral from reach map', () => {
    const closure = expandRulesClosure(fixtureGraph(), ['S'], undefined, {
      englishCanonicals: ['alpha'],
    });
    const { core, peripheral } = partitionRuleTiers(
      ['S'],
      closure.ruleSet,
      closure.reachByRef,
    );
    expect([...core]).toEqual(expect.arrayContaining(['S', 'S.b', 'R1']));
    for (const p of peripheral) {
      expect(closure.reachByRef[p]).toBe('ref_peripheral');
    }
  });
});
