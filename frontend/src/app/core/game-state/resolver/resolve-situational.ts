import { cloneGameState, findObject, placeObject } from '../game-state.defaults';
import type {
  GameObject,
  GameState,
  ResolutionStep,
  ResolutionTrail,
  SituationalEffect,
  StackObject,
  TurnStep,
} from '../game-state.types';
import { applyCombatDamageTba, syncCombatBlockers } from './combat-damage';

const SUPPORTED_EFFECT_TYPES = new Set<SituationalEffect['type']>([
  'damage',
  'destroy',
  'tap',
  'untap',
  'add_counters',
  'remove_counters',
  'grant_keyword',
  'becomes_basic_land_type',
]);

/** Steps with a TBA handler in v0. */
const TBA_COMBAT_DAMAGE_STEPS: TurnStep[] = [
  'first_strike_damage',
  'combat_damage',
];

const STEP_ORDER: TurnStep[] = [
  'untap',
  'upkeep',
  'draw',
  'precombat_main',
  'begin_combat',
  'declare_attackers',
  'declare_blockers',
  'first_strike_damage',
  'combat_damage',
  'end_combat',
  'postcombat_main',
  'end',
  'cleanup',
];

function step(
  kind: ResolutionStep['kind'],
  summary: string,
  ruleRefs: string[],
  mutation?: ResolutionStep['mutation'],
): ResolutionStep {
  return {
    id: crypto.randomUUID(),
    kind,
    summary,
    ruleRefs,
    mutation,
  };
}

/** Lethal / zero-toughness SBA → battlefield → graveyard zone change on the trail. */
function zoneChangeDestroyMutation(
  objectId: string,
  opts?: { damageMarked?: number; sbaRule?: string },
): ResolutionStep['mutation'] {
  return {
    type: 'zone_change',
    objectId,
    from: 'battlefield',
    to: 'graveyard',
    event: 'OBJECT_DESTROYED',
    damageMarked: opts?.damageMarked,
    sbaRule: opts?.sbaRule,
  };
}

function collectCitedRefs(steps: ResolutionStep[]): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  for (const s of steps) {
    for (const r of s.ruleRefs) {
      const key = r.trim().toLowerCase();
      if (!key || seen.has(key)) {
        continue;
      }
      seen.add(key);
      out.push(r.trim());
    }
  }
  return out;
}

function parsePt(value: string | undefined): number | null {
  if (value === undefined || value === '' || value === '*') {
    return null;
  }
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
}

function isCreature(obj: GameObject): boolean {
  const line = (obj.card.typeLine ?? '').toLowerCase();
  const types = obj.computed?.types ?? obj.card.cardTypes ?? [];
  return (
    line.includes('creature') ||
    types.some((t) => t.toLowerCase() === 'creature')
  );
}

function isPlaneswalker(obj: GameObject): boolean {
  const line = (obj.card.typeLine ?? '').toLowerCase();
  return line.includes('planeswalker');
}

function toughnessOf(obj: GameObject): number | null {
  if (obj.computed?.toughness !== undefined) {
    return obj.computed.toughness;
  }
  return parsePt(obj.card.toughness);
}

function moveToGraveyard(state: GameState, objectId: string): GameState {
  const obj = findObject(state, objectId);
  if (!obj || obj.zone === 'graveyard') {
    return state;
  }
  const moved: GameObject = {
    ...obj,
    zone: 'graveyard',
    zoneChangeCounter: obj.zoneChangeCounter + 1,
    damageMarked: 0,
    status: { ...obj.status, tapped: false },
    attachedTo: undefined,
    attachments: [],
  };
  let next = placeObject(state, moved);
  for (const other of [...next.objects]) {
    if (other.attachedTo === objectId) {
      next = placeObject(next, {
        ...other,
        zone: 'graveyard',
        zoneChangeCounter: other.zoneChangeCounter + 1,
        attachedTo: undefined,
      });
    }
    if (other.attachments.includes(objectId)) {
      next = placeObject(next, {
        ...other,
        attachments: other.attachments.filter((id) => id !== objectId),
      });
    }
  }
  return next;
}

export function applyEffect(
  state: GameState,
  effect: SituationalEffect,
): { state: GameState; unsupported?: string; steps: ResolutionStep[] } {
  const steps: ResolutionStep[] = [];
  let next = cloneGameState(state);

  switch (effect.type) {
    case 'damage': {
      for (const tid of effect.targetIds) {
        const obj = findObject(next, tid);
        if (obj) {
          next = placeObject(next, {
            ...obj,
            damageMarked: obj.damageMarked + effect.amount,
          });
          steps.push(
            step(
              'effect',
              `Deal ${effect.amount} damage to ${obj.card.name}`,
              ['120.1', '120.3'],
              { targetId: tid, amount: effect.amount },
            ),
          );
        } else {
          const player = next.players.find((p) => p.id === tid);
          if (player) {
            player.life -= effect.amount;
            steps.push(
              step(
                'effect',
                `Deal ${effect.amount} damage to ${player.name}`,
                ['120.1', '120.3'],
                { playerId: tid, amount: effect.amount },
              ),
            );
          }
        }
      }
      return { state: next, steps };
    }
    case 'destroy': {
      for (const tid of effect.targetIds) {
        const obj = findObject(next, tid);
        if (obj) {
          next = moveToGraveyard(next, tid);
          steps.push(
            step('effect', `Destroy ${obj.card.name}`, ['701.7'], {
              targetId: tid,
            }),
          );
        }
      }
      return { state: next, steps };
    }
    case 'tap':
    case 'untap': {
      const tapped = effect.type === 'tap';
      for (const tid of effect.targetIds) {
        const obj = findObject(next, tid);
        if (obj) {
          next = placeObject(next, {
            ...obj,
            status: { ...obj.status, tapped },
          });
          steps.push(
            step(
              'effect',
              `${tapped ? 'Tap' : 'Untap'} ${obj.card.name}`,
              ['701.21', '701.24'],
              { targetId: tid },
            ),
          );
        }
      }
      return { state: next, steps };
    }
    case 'add_counters':
    case 'remove_counters': {
      for (const tid of effect.targetIds) {
        const obj = findObject(next, tid);
        if (!obj) {
          continue;
        }
        const counters = [...obj.counters];
        const idx = counters.findIndex((c) => c.type === effect.counter.type);
        const delta =
          effect.type === 'add_counters'
            ? effect.counter.count
            : -effect.counter.count;
        if (idx >= 0) {
          counters[idx] = {
            ...counters[idx],
            count: Math.max(0, counters[idx].count + delta),
          };
        } else if (delta > 0) {
          counters.push({ type: effect.counter.type, count: delta });
        }
        next = placeObject(next, { ...obj, counters });
        steps.push(
          step(
            'effect',
            `${effect.type === 'add_counters' ? 'Add' : 'Remove'} counters on ${obj.card.name}`,
            ['122'],
            { targetId: tid },
          ),
        );
      }
      return { state: next, steps };
    }
    case 'grant_keyword': {
      for (const tid of effect.targetIds) {
        const obj = findObject(next, tid);
        if (!obj) {
          continue;
        }
        const keywords = [
          ...(obj.computed?.keywords ?? obj.card.keywords ?? []),
        ];
        if (!keywords.map((k) => k.toLowerCase()).includes(effect.keyword.toLowerCase())) {
          keywords.push(effect.keyword);
        }
        next = placeObject(next, {
          ...obj,
          computed: { ...obj.computed, keywords },
        });
        steps.push(
          step(
            'effect',
            `Grant ability to ${obj.card.name}`,
            ['613.1f'],
            { targetId: tid, keyword: effect.keyword },
          ),
        );
      }
      return { state: next, steps };
    }
    case 'becomes_basic_land_type': {
      const targets =
        effect.targetIds.length > 0
          ? effect.targetIds
          : next.objects
              .filter((o) => {
                const line = (o.card.typeLine ?? '').toLowerCase();
                return (
                  o.zone === 'battlefield' &&
                  line.includes('land') &&
                  !line.includes('basic')
                );
              })
              .map((o) => o.objectId);
      for (const tid of targets) {
        const obj = findObject(next, tid);
        if (!obj) {
          continue;
        }
        next = placeObject(next, {
          ...obj,
          computed: {
            ...obj.computed,
            types: ['Land'],
            keywords: obj.computed?.keywords ?? obj.card.keywords,
          },
          card: {
            ...obj.card,
            typeLine: `Land — ${effect.landType}`,
          },
        });
        steps.push(
          step(
            'effect',
            `${obj.card.name} becomes ${effect.landType}`,
            ['305.7', '613.1d'],
            { targetId: tid, landType: effect.landType },
          ),
        );
      }
      return { state: next, steps };
    }
    case 'unsupported':
      return {
        state: next,
        unsupported: effect.summary,
        steps: [
          step('stop', `Unsupported effect: ${effect.summary}`, [], { effect }),
        ],
      };
    default:
      return {
        state: next,
        unsupported: 'unknown effect',
        steps: [step('stop', 'Unknown effect type', [])],
      };
  }
}

export function applyStateBasedActions(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
  changed: boolean;
} {
  let next = cloneGameState(state);
  const steps: ResolutionStep[] = [];
  let changed = false;

  for (const player of next.players) {
    if (player.life <= 0) {
      steps.push(
        step(
          'sba',
          `${player.name} has 0 or less life (704.5a)`,
          ['704.5a'],
          { playerId: player.id },
        ),
      );
    }
    if (player.poison >= 10) {
      steps.push(
        step(
          'sba',
          `${player.name} has 10 or more poison counters (704.5c)`,
          ['704.5c'],
          { playerId: player.id },
        ),
      );
    }
  }

  for (const obj of [...next.objects]) {
    if (obj.zone !== 'battlefield' || !isCreature(obj)) {
      continue;
    }
    const tough = toughnessOf(obj);
    if (tough !== null && tough <= 0) {
      next = moveToGraveyard(next, obj.objectId);
      steps.push(
        step(
          'sba',
          `${obj.card.name} has 0 or less toughness (704.5f) — destroyed`,
          ['704.5f'],
          zoneChangeDestroyMutation(obj.objectId, { sbaRule: '704.5f' }),
        ),
      );
      changed = true;
      continue;
    }
    if (tough !== null && obj.damageMarked >= tough) {
      const marked = obj.damageMarked;
      next = moveToGraveyard(next, obj.objectId);
      steps.push(
        step(
          'sba',
          `${obj.card.name} has lethal damage (704.5g) — destroyed`,
          ['704.5g'],
          zoneChangeDestroyMutation(obj.objectId, {
            damageMarked: marked,
            sbaRule: '704.5g',
          }),
        ),
      );
      changed = true;
    }
  }

  for (const obj of [...next.objects]) {
    if (obj.zone !== 'battlefield' || !isPlaneswalker(obj)) {
      continue;
    }
    const loyalty =
      obj.counters.find((c) => c.type.toLowerCase() === 'loyalty')?.count ??
      parsePt(obj.card.loyalty) ??
      null;
    if (loyalty !== null && loyalty <= 0) {
      next = moveToGraveyard(next, obj.objectId);
      steps.push(
        step(
          'sba',
          `${obj.card.name} has 0 loyalty (704.5i) — destroyed`,
          ['704.5i'],
          zoneChangeDestroyMutation(obj.objectId, { sbaRule: '704.5i' }),
        ),
      );
      changed = true;
    }
  }

  const legends = next.objects.filter((o) => {
    if (o.zone !== 'battlefield') {
      return false;
    }
    return (o.card.typeLine ?? '').toLowerCase().includes('legendary');
  });
  const byKey = new Map<string, GameObject[]>();
  for (const leg of legends) {
    const key = `${leg.controllerId}::${leg.card.name.toLowerCase()}`;
    const list = byKey.get(key) ?? [];
    list.push(leg);
    byKey.set(key, list);
  }
  for (const group of byKey.values()) {
    if (group.length < 2) {
      continue;
    }
    for (const dup of group.slice(1)) {
      next = moveToGraveyard(next, dup.objectId);
      steps.push(
        step(
          'sba',
          `Legend rule: put ${dup.card.name} into graveyard (704.5j)`,
          ['704.5j'],
          { objectId: dup.objectId },
        ),
      );
      changed = true;
    }
  }

  return { state: next, steps, changed };
}

function resolveStackTop(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
  unsupported?: string;
} {
  if (state.stack.length === 0) {
    return { state, steps: [] };
  }
  const next = cloneGameState(state);
  const top = next.stack[next.stack.length - 1] as StackObject;
  next.stack = next.stack.slice(0, -1);
  const steps: ResolutionStep[] = [
    step(
      'stack_resolve',
      `Resolve ${top.kind}: ${top.summary ?? top.id}`,
      ['608.1', '608.2'],
      { stackId: top.id },
    ),
  ];
  if (!top.effect) {
    return {
      state: next,
      steps: [
        ...steps,
        step('note', 'Stack object had no typed effect', []),
      ],
    };
  }
  const applied = applyEffect(next, top.effect);
  return {
    state: applied.state,
    steps: [...steps, ...applied.steps],
    unsupported: applied.unsupported,
  };
}

/** Pre-scan: schema fields the v0 engine cannot honor → explicit unsupported. */
export function preScanUnsupported(state: GameState): string | null {
  if (state.pendingTriggers.length > 0) {
    return 'pending_triggers';
  }
  for (const reg of state.continuousEffects) {
    if (
      !SUPPORTED_EFFECT_TYPES.has(reg.effect.type) ||
      reg.effect.type === 'unsupported'
    ) {
      return `continuous_effect:${reg.effect.type}`;
    }
  }
  for (const so of state.stack) {
    if (
      so.effect &&
      (!SUPPORTED_EFFECT_TYPES.has(so.effect.type) ||
        so.effect.type === 'unsupported')
    ) {
      return `stack_effect:${so.effect.type}`;
    }
  }
  return null;
}

function applyTurnBasedActions(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
  unsupported?: string;
} {
  const stepName = state.turn.step;
  if (TBA_COMBAT_DAMAGE_STEPS.includes(stepName)) {
    const tba = applyCombatDamageTba(state);
    return { state: tba.state, steps: tba.steps };
  }
  // No TBA work for other supported idle steps
  if (
    stepName === 'untap' ||
    stepName === 'upkeep' ||
    stepName === 'draw'
  ) {
    // v0: no TBA implementation for these — only illegal if goal requires them
    return {
      state,
      steps: [],
      unsupported: `turn_based_action:${stepName}`,
    };
  }
  return { state, steps: [] };
}

function advanceTurnStep(state: GameState): GameState | null {
  const idx = STEP_ORDER.indexOf(state.turn.step);
  if (idx < 0 || idx >= STEP_ORDER.length - 1) {
    return null;
  }
  const nextStep = STEP_ORDER[idx + 1];
  const next = cloneGameState(state);
  next.turn.step = nextStep;
  if (
    nextStep === 'begin_combat' ||
    nextStep === 'declare_attackers' ||
    nextStep === 'declare_blockers' ||
    nextStep === 'first_strike_damage' ||
    nextStep === 'combat_damage' ||
    nextStep === 'end_combat'
  ) {
    next.turn.phase = 'combat';
  } else if (nextStep === 'precombat_main') {
    next.turn.phase = 'precombat_main';
  } else if (nextStep === 'postcombat_main') {
    next.turn.phase = 'postcombat_main';
  } else if (nextStep === 'end' || nextStep === 'cleanup') {
    next.turn.phase = 'ending';
  }
  return next;
}

/** Exported for engine.stabilizeGame — native SBA loop (704.3), not requires_check. */
export function runSbaLoop(state: GameState): {
  state: GameState;
  steps: ResolutionStep[];
} {
  let current = state;
  const steps: ResolutionStep[] = [];
  let changed = true;
  let round = 0;
  while (changed && round < 16) {
    round += 1;
    const sba = applyStateBasedActions(current);
    current = sba.state;
    steps.push(...sba.steps);
    changed = sba.changed;
  }
  return { state: current, steps };
}

function goalLikelyMet(state: GameState, steps: ResolutionStep[]): boolean {
  const kind = state.meta.questionGoal.kind;
  if (kind === 'combat_result') {
    return (
      state.turn.step === 'end_combat' ||
      state.turn.step === 'postcombat_main' ||
      steps.some((s) => s.kind === 'tba' && s.ruleRefs.includes('510.2'))
    );
  }
  if (kind === 'sba_outcome') {
    return steps.some((s) => s.kind === 'sba');
  }
  if (kind === 'stack_order') {
    return state.stack.length === 0 && steps.some((s) => s.kind === 'stack_resolve');
  }
  return steps.some((s) => s.kind === 'tba' || s.kind === 'sba' || s.kind === 'stack_resolve' || s.kind === 'effect');
}

/**
 * Generic situational resolver: TBA → SBA → stack → (triggers unsupported) → advance step.
 */
export function resolveSituational(state: GameState): ResolutionTrail {
  const steps: ResolutionStep[] = [];

  if (state.meta.unknownSlots.length > 0) {
    const stop = [
      step(
        'stop',
        `Material unknown slots: ${state.meta.unknownSlots.map((s) => s.id).join(', ')}`,
        [],
        { unknownSlots: state.meta.unknownSlots },
      ),
    ];
    return {
      outcome: 'insufficient_state',
      steps: stop,
      finalState: state,
      citedRuleRefs: [],
      answerSummary: 'Cannot resolve until decisive board facts are clarified.',
    };
  }

  const unsupported = preScanUnsupported(state);
  if (unsupported) {
    const stop = [
      step('stop', `Unsupported by situational engine: ${unsupported}`, [], {
        unsupported,
      }),
    ];
    return {
      outcome: 'unsupported_effect',
      steps: stop,
      finalState: state,
      citedRuleRefs: [],
      answerSummary: unsupported,
      unsupportedReason: unsupported,
    };
  }

  let current = cloneGameState(state);

  // Apply supported continuous effect registrations once up front
  for (const reg of current.continuousEffects) {
    const applied = applyEffect(current, reg.effect);
    if (applied.unsupported) {
      return {
        outcome: 'unsupported_effect',
        steps: [...steps, ...applied.steps],
        finalState: current,
        citedRuleRefs: collectCitedRefs([...steps, ...applied.steps]),
        answerSummary: applied.unsupported,
        unsupportedReason: applied.unsupported,
      };
    }
    current = applied.state;
    steps.push(...applied.steps);
  }

  let progressed = false;
  let iterations = 0;
  const maxIter = 24;

  while (iterations < maxIter) {
    iterations += 1;
    const stepBefore = current.turn.step;

    // Skip TBA unsupported for idle combat setup steps — only damage steps run 510.2
    if (TBA_COMBAT_DAMAGE_STEPS.includes(current.turn.step)) {
      const tba = applyTurnBasedActions(current);
      if (tba.unsupported) {
        return {
          outcome: 'unsupported_effect',
          steps: [...steps, ...tba.steps],
          finalState: current,
          citedRuleRefs: collectCitedRefs([...steps, ...tba.steps]),
          answerSummary: tba.unsupported,
          unsupportedReason: tba.unsupported,
        };
      }
      if (tba.steps.length > 0) {
        progressed = true;
      }
      current = tba.state;
      steps.push(...tba.steps);
    } else if (
      current.turn.step === 'untap' ||
      current.turn.step === 'upkeep' ||
      current.turn.step === 'draw'
    ) {
      // Starting in these steps: advance without applying (v0 has no TBA) —
      // unless question requires resolving TBA here.
      if (
        state.meta.questionGoal.kind !== 'combat_result' &&
        state.meta.questionGoal.kind !== 'sba_outcome' &&
        state.meta.questionGoal.kind !== 'stack_order' &&
        state.meta.questionGoal.kind !== 'general'
      ) {
        return {
          outcome: 'unsupported_effect',
          steps: [
            ...steps,
            step(
              'stop',
              `Unsupported turn-based action for step ${current.turn.step}`,
              [],
              { step: current.turn.step },
            ),
          ],
          finalState: current,
          citedRuleRefs: collectCitedRefs(steps),
          unsupportedReason: `turn_based_action:${current.turn.step}`,
          answerSummary: `turn_based_action:${current.turn.step}`,
        };
      }
    }

    // Native SBA stabilize (704.3) — not driven by requires_check catalog.
    const sba = runSbaLoop(current);
    if (sba.steps.length > 0) {
      progressed = true;
      steps.push({
        id: crypto.randomUUID(),
        kind: 'note',
        summary: 'Check state-based actions until none apply (704.3)',
        ruleRefs: ['704.3'],
      });
    }
    current = syncCombatBlockers(sba.state);
    steps.push(...sba.steps);

    let stackGuard = 0;
    while (current.stack.length > 0 && stackGuard < 32) {
      stackGuard += 1;
      const resolved = resolveStackTop(current);
      current = resolved.state;
      steps.push(...resolved.steps);
      progressed = true;
      if (resolved.unsupported) {
        return {
          outcome: 'unsupported_effect',
          steps,
          finalState: current,
          citedRuleRefs: collectCitedRefs(steps),
          answerSummary: resolved.unsupported,
          unsupportedReason: resolved.unsupported,
        };
      }
      const after = runSbaLoop(current);
      current = after.state;
      steps.push(...after.steps);
    }

    if (current.pendingTriggers.length > 0) {
      return {
        outcome: 'unsupported_effect',
        steps: [
          ...steps,
          step('stop', 'Pending triggers not modeled in v0', [], {
            pendingTriggers: current.pendingTriggers,
          }),
        ],
        finalState: current,
        citedRuleRefs: collectCitedRefs(steps),
        unsupportedReason: 'pending_triggers',
        answerSummary: 'pending_triggers',
      };
    }

    if (goalLikelyMet(current, steps) && current.turn.step === 'end_combat') {
      break;
    }
    if (
      goalLikelyMet(current, steps) &&
      (current.meta.questionGoal.kind === 'sba_outcome' ||
        current.meta.questionGoal.kind === 'stack_order') &&
      current.stack.length === 0
    ) {
      break;
    }

    // CR 510.3: after combat damage, active player gets priority before the next step.
    // v0 stub: record the window and assume all players pass (no instants modeled).
    if (
      stepBefore === 'first_strike_damage' ||
      stepBefore === 'combat_damage'
    ) {
      steps.push(
        step(
          'priority',
          'Priority window after combat damage — players pass (510.3)',
          ['510.3'],
          {
            type: 'priority_window',
            window: 'post_combat_damage',
            playersPassed: true,
          },
        ),
      );
    }

    // Advance step when current step work is done
    const advanced = advanceTurnStep(current);
    if (!advanced) {
      break;
    }
    // Stop after leaving combat damage sequence when combat goal met
    if (
      stepBefore === 'combat_damage' &&
      advanced.turn.step === 'end_combat' &&
      progressed
    ) {
      current = advanced;
      steps.push(
        step(
          'step_advance',
          `Advance to ${advanced.turn.step}`,
          [],
          { from: stepBefore, to: advanced.turn.step },
        ),
      );
      break;
    }
    current = advanced;
    steps.push(
      step(
        'step_advance',
        `Advance to ${advanced.turn.step}`,
        [],
        { from: stepBefore, to: advanced.turn.step },
      ),
    );

    // Safety: don't loop forever advancing past end_combat for combat goals
    if (
      current.meta.questionGoal.kind === 'combat_result' &&
      (current.turn.step === 'postcombat_main' ||
        current.turn.step === 'end' ||
        current.turn.step === 'cleanup')
    ) {
      break;
    }
  }

  const citedRuleRefs = collectCitedRefs(steps);
  if (
    !progressed &&
    steps.every(
      (s) =>
        s.kind === 'step_advance' ||
        s.kind === 'note' ||
        s.kind === 'priority',
    )
  ) {
    return {
      outcome: 'no_resolution',
      steps: [
        ...steps,
        step('stop', 'No resolution progress toward questionGoal', [], {
          questionGoal: state.meta.questionGoal,
        }),
      ],
      finalState: current,
      citedRuleRefs,
      answerSummary: 'no_resolution',
    };
  }

  if (!goalLikelyMet(current, steps) && !progressed) {
    return {
      outcome: 'no_resolution',
      steps,
      finalState: current,
      citedRuleRefs,
      answerSummary: 'Question goal not reached.',
    };
  }

  const summary =
    steps
      .filter((s) => s.kind === 'tba' || s.kind === 'sba' || s.kind === 'effect')
      .map((s) => s.summary)
      .slice(-6)
      .join(' → ') || 'Resolution completed.';

  return {
    outcome: 'answered',
    steps,
    finalState: current,
    citedRuleRefs,
    answerSummary: summary,
  };
}
