/**
 * Regression for trace 8acf45d1: double-strike combat must keep SBA refs
 * in closure + inject (704.5, 704.5f, 510.2) and not invent ref_needs_hint gaps.
 */
import { auditRuleCoverage } from './rules-auditor';
import {
  buildInterpretationPlanFromTrail,
  expandRulesClosure,
  formatClosurePassagesWithRefs,
} from './graph-expand';
import type { RulesGraphDocument, RulesGraphNode } from './rules-graph.types';

function node(
  ruleRef: string,
  text: string,
  refs: string[] = [],
): RulesGraphNode {
  return {
    ruleRef,
    text,
    parentRef: null,
    subrules: [],
    references: refs,
    overrides: [],
    layer: null,
    nodeKind: 'rule',
  };
}

function combatGraph(): RulesGraphDocument {
  const nodes = [
    node('702.4', 'Double Strike.', ['702.4b']),
    node(
      '702.4b',
      'Double strike deals combat damage twice. See rule 510.4.',
      ['510.4', '702.7'],
    ),
    node('702.7', 'First Strike.'),
    node(
      '702.7b',
      'First strike deals combat damage before creatures without it.',
      ['510.4'],
    ),
    node(
      '510.4',
      'First strike / double strike combat damage step.',
      ['510.2'],
    ),
    node('510.2', 'End of combat damage step.'),
    node('704.5', 'State-based actions.'),
    node('704.5f', 'Creature with lethal damage is destroyed.'),
    node(
      '702.158',
      'Unrelated ability that should not consume the prompt budget.',
    ),
    node('704.5u', 'Unrelated SBA letter.', ['702.158']),
    node('704.5z', 'Another unrelated SBA letter.'),
  ];
  return {
    crVersion: 'test-8acf45d1',
    byKeyword: { 'double strike': ['702.4'] },
    nodes,
    edges: [
      { from: '702.4', to: '702.4b', type: 'PART_OF', granularity: 'rule' },
      {
        from: '702.4b',
        to: '510.4',
        type: 'REFERENCES',
        granularity: 'rule',
      },
      {
        from: '702.4b',
        to: '702.7',
        type: 'REFERENCES',
        granularity: 'rule',
      },
      {
        from: '702.4b',
        to: '704.5',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      {
        from: '702.4b',
        to: '704.5f',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      {
        from: '510.4',
        to: '510.2',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      {
        from: '510.4',
        to: '704.5',
        type: 'REQUIRES_CHECK',
        granularity: 'rule',
      },
      // Would flood the prompt if PART_OF from requires_check were followed.
      { from: '704.5', to: '704.5u', type: 'PART_OF', granularity: 'rule' },
      { from: '704.5', to: '704.5z', type: 'PART_OF', granularity: 'rule' },
      { from: '704.5', to: '704.5f', type: 'PART_OF', granularity: 'rule' },
      {
        from: '704.5u',
        to: '702.158',
        type: 'REFERENCES',
        granularity: 'rule',
      },
    ],
  };
}

describe('regression 8acf45d1 combat SBA closure', () => {
  it('keeps 704.5, 704.5f, 510.2 in closure and inject', () => {
    const graph = combatGraph();
    const closure = expandRulesClosure(graph, ['702.4', '702.4b', '510.4'], {
      maxRules: 40,
      maxDepth: 3,
      maxTokens: 8000,
    });
    const pass = auditRuleCoverage({
      ruleSet: closure.ruleSet,
      glossaryRuleIds: ['702.4'],
      budgetHit: closure.budgetHit,
      droppedRefs: closure.droppedRefs,
      round: 1,
      graph,
      reachByRef: closure.reachByRef,
      hints: {
        queryText:
          '2/2 with double strike blocked by 1/1 with double strike — damage?',
        preferredRuleRefs: ['702.4', '702.4b', '510.4'],
      },
    });

    const refs = pass.finalRuleSet.map((n) => n.ruleRef);
    expect(refs).toEqual(expect.arrayContaining(['704.5', '704.5f', '510.2']));
    expect(pass.audit.gaps).not.toContain('702.158');
    expect(pass.audit.gaps).not.toContain('704.5aa');
    expect(pass.requiredChecks).toEqual(
      expect.arrayContaining(['704.5', '704.5f', '510.2']),
    );

    const { injectedRuleRefs } = formatClosurePassagesWithRefs(
      pass.finalRuleSet,
      120,
      {
        seeds: ['702.4'],
        reachByRef: {
          ...closure.reachByRef,
          '704.5': 'requires_check',
          '704.5f': 'requires_check',
          '510.2': 'requires_check',
        },
        pinRefs: pass.requiredChecks,
      },
    );
    expect(injectedRuleRefs).toEqual(
      expect.arrayContaining(['704.5', '704.5f', '510.2']),
    );
    // PART_OF from requires_check must not pull lettered siblings.
    expect(refs).not.toContain('704.5u');
    expect(refs).not.toContain('704.5z');
    expect(injectedRuleRefs).not.toContain('704.5u');
    expect(injectedRuleRefs).not.toContain('704.5z');

    // Pins / checks before seeds/peripheral — 704.5f not buried under garbage.
    const pinIdx = Math.min(
      ...['704.5', '704.5f', '510.2']
        .map((r) => injectedRuleRefs.indexOf(r))
        .filter((i) => i >= 0),
    );
    const seedIdx = injectedRuleRefs.indexOf('702.4');
    if (seedIdx >= 0) {
      expect(pinIdx).toBeLessThan(seedIdx);
    }
  });

  it('interleaves REQUIRES_CHECK after double-strike seed in interpretation plan', () => {
    const graph = combatGraph();
    const closure = expandRulesClosure(graph, ['702.4', '702.4b', '510.4']);
    const plan = buildInterpretationPlanFromTrail(
      closure.expansionTrail,
      ['702.4', '702.4b', '510.4'],
      closure.ruleSet,
    );
    const labels = plan.steps.map((s) => s.label);
    const applyBb = labels.findIndex((l) => l === 'Apply 702.4b');
    const checkF = labels.findIndex((l) =>
      l.includes('After 702.4b, check 704.5f'),
    );
    expect(applyBb).toBeGreaterThanOrEqual(0);
    expect(checkF).toBeGreaterThan(applyBb);
    // Check must not sit after a long PART_OF dump — within early steps.
    expect(checkF).toBeLessThan(8);
    expect(plan.steps.length).toBeLessThanOrEqual(10);
    // Dedup: 702.4b appears once.
    expect(plan.steps.filter((s) => s.ruleRefs.includes('702.4b')).length).toBe(
      1,
    );
  });
});
