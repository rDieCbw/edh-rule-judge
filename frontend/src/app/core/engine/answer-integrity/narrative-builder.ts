import type {
  ResolutionMutation,
  ResolutionStep,
  ResolutionTrail,
} from '../../game-state/game-state.types';
import type {
  BuildNarrativeInput,
  NarrativeBundle,
  NarrativeEventType,
  NarrativeFact,
  NarrativeStep,
} from './types';

function asMutation(
  step: ResolutionStep,
): ResolutionMutation | Record<string, unknown> | undefined {
  return step.mutation;
}

function damageDealtFacts(
  mutation: Record<string, unknown>,
  finalCombat: ResolutionTrail['finalState']['combat'],
): NarrativeFact[] {
  const events = Array.isArray(mutation['damageEvents'])
    ? (mutation['damageEvents'] as Array<{
        from: string;
        to: string;
        amount: number;
      }>)
    : [];
  const facts: NarrativeFact[] = [
    { type: 'step_occurred', value: true },
    { type: 'damage_assignments', value: events.length },
  ];
  for (const e of events) {
    facts.push({
      type: 'damage_event',
      value: { from: e.from, to: e.to, amount: e.amount },
    });
  }
  const after = Array.isArray(mutation['objectDamageAfter'])
    ? (mutation['objectDamageAfter'] as Array<{
        objectId: string;
        damageMarked: number;
      }>)
    : [];
  for (const o of after) {
    facts.push({
      type: 'object_damage_after',
      value: { objectId: o.objectId, damageMarked: o.damageMarked },
    });
  }
  // Zero-assignment combat damage + sticky blocked attacker → no current blockers.
  if (
    events.length === 0 &&
    finalCombat?.attackers.some(
      (a) =>
        (a.wasBlocked || (a.declaredBlockerIds?.length ?? 0) > 0) &&
        (a.currentBlockerIds?.length ?? 0) === 0,
    )
  ) {
    facts.push({ type: 'blocked_attacker_no_current_blockers', value: true });
  }
  return facts;
}

function mapStep(
  step: ResolutionStep,
  trail: ResolutionTrail,
): NarrativeStep | null {
  const mut = asMutation(step) as Record<string, unknown> | undefined;
  const mutType = typeof mut?.['type'] === 'string' ? mut['type'] : null;

  if (step.kind === 'tba' && mutType === 'damage_dealt') {
    return {
      stepId: step.id,
      eventType: 'combat_damage',
      facts: damageDealtFacts(mut ?? {}, trail.finalState.combat),
      sourceRuleRefs: [...step.ruleRefs],
      summary: step.summary,
    };
  }

  if (step.kind === 'sba' && mutType === 'zone_change') {
    const facts: NarrativeFact[] = [
      {
        type: 'zone_change',
        value: {
          objectId: mut?.['objectId'],
          from: mut?.['from'],
          to: mut?.['to'],
          event: mut?.['event'],
          damageMarked: mut?.['damageMarked'],
          sbaRule: mut?.['sbaRule'],
        },
      },
    ];
    if (mut?.['event'] === 'OBJECT_DESTROYED' || mut?.['to'] === 'graveyard') {
      facts.push({
        type: 'object_destroyed',
        value: {
          objectId: mut?.['objectId'],
          damageMarked: mut?.['damageMarked'],
        },
      });
    }
    return {
      stepId: step.id,
      eventType: 'sba',
      facts,
      sourceRuleRefs: [...step.ruleRefs],
      summary: step.summary,
    };
  }

  if (step.kind === 'priority') {
    return {
      stepId: step.id,
      eventType: 'priority',
      facts: [
        { type: 'priority_window', value: true },
        {
          type: 'players_passed',
          value: mutType === 'priority_window' ? mut?.['playersPassed'] === true : true,
        },
      ],
      sourceRuleRefs: [...step.ruleRefs],
      summary: step.summary,
    };
  }

  if (step.kind === 'step_advance') {
    const from =
      mutType === 'step_advance'
        ? mut?.['from']
        : (mut as { from?: string } | undefined)?.from;
    const to =
      mutType === 'step_advance'
        ? mut?.['to']
        : (mut as { to?: string } | undefined)?.to;
    return {
      stepId: step.id,
      eventType: 'step_advance',
      facts: [{ type: 'phase_advance', value: { from, to } }],
      sourceRuleRefs: [...step.ruleRefs],
      summary: step.summary,
    };
  }

  // Skip pure notes / stop / unsupported noise unless they carry mutations we care about.
  if (step.kind === 'note' || step.kind === 'stop') {
    return null;
  }

  const eventType: NarrativeEventType =
    step.kind === 'sba'
      ? 'sba'
      : step.kind === 'tba'
        ? 'combat_damage'
        : 'other';
  return {
    stepId: step.id,
    eventType,
    facts: [{ type: 'step_occurred', value: true }],
    sourceRuleRefs: [...step.ruleRefs],
    summary: step.summary,
  };
}

/** Project ResolutionTrail into structured narrative facts (no invention). */
export function buildNarrativeFromTrail(
  input: BuildNarrativeInput,
): NarrativeBundle {
  const { trail, finalObjects } = input;
  const steps: NarrativeStep[] = [];
  for (const step of trail.steps) {
    const mapped = mapStep(step, trail);
    if (mapped) {
      steps.push(mapped);
    }
  }
  return {
    steps,
    finalObjects: [...finalObjects],
    citedRuleRefs: [...trail.citedRuleRefs],
    outcome: trail.outcome,
  };
}

/** All recorded damage events across narrative combat_damage steps. */
export function allDamageEventsFromBundle(
  bundle: NarrativeBundle,
): Array<{ from: string; to: string; amount: number; stepId: string }> {
  const out: Array<{ from: string; to: string; amount: number; stepId: string }> =
    [];
  for (const step of bundle.steps) {
    if (step.eventType !== 'combat_damage') {
      continue;
    }
    for (const fact of step.facts) {
      if (fact.type !== 'damage_event') {
        continue;
      }
      const v = fact.value as { from: string; to: string; amount: number };
      out.push({ ...v, stepId: step.stepId });
    }
  }
  return out;
}

/** Object ids destroyed (zone_change to graveyard / OBJECT_DESTROYED) in trail order. */
export function destroyedObjectIdsInOrder(bundle: NarrativeBundle): string[] {
  const ids: string[] = [];
  for (const step of bundle.steps) {
    for (const fact of step.facts) {
      if (fact.type !== 'object_destroyed') {
        continue;
      }
      const id = (fact.value as { objectId?: string })?.objectId;
      if (id) {
        ids.push(id);
      }
    }
  }
  return ids;
}
