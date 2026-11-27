import {
  buildFallbackInterpretationPlan,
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

  it('relevance-prunes when over maxRelevantRules', () => {
    const result = expandRulesClosure(
      fixtureGraph(),
      ['S'],
      { maxRules: 40, maxDepth: 3, maxTokens: 8000, maxRelevantRules: 2 },
      { queryText: 'alpha', englishCanonicals: ['alpha'] },
    );
    expect(result.ruleSet.length).toBeLessThanOrEqual(2);
    expect(result.relevancePruned).toBe(true);
    expect(result.ruleSet.map((n) => n.ruleRef)).toContain('S');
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

  it('builds fallback interpretation steps from seeds', () => {
    const closure = expandRulesClosure(fixtureGraph(), ['S']);
    const plan = buildFallbackInterpretationPlan(['S'], closure.ruleSet);
    expect(plan.steps.length).toBeGreaterThanOrEqual(1);
    expect(plan.steps[0]?.ruleRefs).toEqual(
      expect.arrayContaining(['S', 'S.b']),
    );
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
