/**
 * Trail validator — block Confirmed narration when simulation contradicts the trail.
 */
import type {
  GameObject,
  GameState,
  ResolutionTrail,
} from '../game-state/game-state.types';

export type TrailValidation = {
  ok: boolean;
  reasons: string[];
};

function damageEventsFromTrail(
  trail: ResolutionTrail,
): Array<{ from: string; to: string; amount: number }> {
  const out: Array<{ from: string; to: string; amount: number }> = [];
  for (const s of trail.steps) {
    const m = s.mutation as
      | { damageEvents?: Array<{ from: string; to: string; amount: number }> }
      | undefined;
    if (m?.damageEvents) {
      out.push(...m.damageEvents);
    }
  }
  return out;
}

function objectKeywords(obj: GameObject | undefined): string[] {
  if (!obj) {
    return [];
  }
  return [
    ...(obj.card.keywords ?? []),
    ...(obj.computed?.keywords ?? []),
  ].map((k) => k.toLowerCase());
}

function hasFirstStrike(obj: GameObject | undefined): boolean {
  return objectKeywords(obj).some((k) => k.includes('first strike'));
}

function hasDoubleStrike(obj: GameObject | undefined): boolean {
  return objectKeywords(obj).some((k) => k.includes('double strike'));
}

/**
 * Collect dealer ids from a damage_dealt mutation (dealers[] and/or damageEvents.from).
 */
function dealersFromMutation(mutation: unknown): string[] {
  const m = mutation as
    | {
        dealers?: string[];
        damageEvents?: Array<{ from: string }>;
      }
    | undefined;
  const ids = new Set<string>();
  for (const id of m?.dealers ?? []) {
    ids.add(id);
  }
  for (const e of m?.damageEvents ?? []) {
    ids.add(e.from);
  }
  return [...ids];
}

/**
 * When a board simulation was expected and outcome is answered, check consistency.
 */
export function validateResolutionTrail(
  initial: GameState,
  trail: ResolutionTrail,
): TrailValidation {
  const reasons: string[] = [];
  if (trail.outcome !== 'answered') {
    return { ok: true, reasons: [] };
  }

  const combat = initial.combat;
  if (!combat || combat.attackers.length === 0) {
    return { ok: true, reasons: [] };
  }

  const events = damageEventsFromTrail(trail);
  const playerIds = new Set(initial.players.map((p) => p.id));

  for (const atk of combat.attackers) {
    const wasBlocked =
      atk.wasBlocked ||
      (atk.declaredBlockerIds?.length ?? atk.blockers?.length ?? 0) > 0;
    if (!wasBlocked) {
      continue;
    }
    // Blocked without trample should not deal combat damage to the defending player.
    const attackerObj = initial.objects.find((o) => o.objectId === atk.attackerId);
    const keywords = [
      ...(attackerObj?.card.keywords ?? []),
      ...(attackerObj?.computed?.keywords ?? []),
    ].map((k) => k.toLowerCase());
    const hasTrample = keywords.some((k) => k.includes('trample'));
    if (hasTrample) {
      continue;
    }
    const toPlayer = events.filter(
      (e) => e.from === atk.attackerId && playerIds.has(e.to),
    );
    if (toPlayer.length > 0) {
      reasons.push(
        `Blocked attacker ${atk.attackerId} dealt combat damage to player (expected 0 without trample)`,
      );
    }
  }

  // Lethal damage on a creature should produce an sba step citing 704.5g when toughness known.
  const hadCreatureDamage = events.some((e) => !playerIds.has(e.to));
  const sbaLethal = trail.steps.some(
    (s) => s.kind === 'sba' && s.ruleRefs.some((r) => r.startsWith('704.5')),
  );
  if (hadCreatureDamage) {
    // Soft check: if any creature ended in GY from BF with damage, expect SBA.
    for (const obj of trail.finalState.objects) {
      const initialObj = initial.objects.find((o) => o.objectId === obj.objectId);
      if (
        initialObj &&
        initialObj.zone === 'battlefield' &&
        obj.zone === 'graveyard' &&
        !sbaLethal
      ) {
        reasons.push(
          `Object ${obj.objectId} left battlefield without SBA step in trail`,
        );
      }
    }
  }

  const lifeBefore = new Map(initial.players.map((p) => [p.id, p.life]));
  for (const p of trail.finalState.players) {
    const before = lifeBefore.get(p.id);
    if (before === undefined) {
      continue;
    }
    const lost = before - p.life;
    if (lost > 0) {
      const blockedNoTrample = combat.attackers.some((a) => {
        const blocked =
          a.wasBlocked ||
          (a.declaredBlockerIds?.length ?? a.blockers?.length ?? 0) > 0;
        if (!blocked) {
          return false;
        }
        const o = initial.objects.find((x) => x.objectId === a.attackerId);
        const kws = [...(o?.card.keywords ?? [])].map((k) => k.toLowerCase());
        return !kws.some((k) => k.includes('trample')) && a.defenderId === p.id;
      });
      if (blockedNoTrample) {
        reasons.push(
          `Defending player ${p.id} lost ${lost} life while attackers were blocked without trample`,
        );
      }
    }
  }

  // Semantic dealer eligibility vs initial-state keywords (mirrors combat-damage filter).
  const hadFirstStrikeStep = trail.steps.some(
    (s) =>
      s.kind === 'tba' &&
      (s.mutation as { type?: string; step?: string } | undefined)?.type ===
        'damage_dealt' &&
      (s.mutation as { step?: string }).step === 'first_strike_damage',
  );
  for (const s of trail.steps) {
    if (s.kind !== 'tba') {
      continue;
    }
    const m = s.mutation as
      | { type?: string; step?: string }
      | undefined;
    if (m?.type !== 'damage_dealt') {
      continue;
    }
    const step = m.step;
    const dealers = dealersFromMutation(s.mutation);
    // Player damage sources are not required to hold FS/DS keywords.
    const creatureDealers = dealers.filter((id) => !playerIds.has(id));
    for (const id of creatureDealers) {
      const obj = initial.objects.find((o) => o.objectId === id);
      if (step === 'first_strike_damage') {
        if (!hasFirstStrike(obj) && !hasDoubleStrike(obj)) {
          reasons.push(
            `Dealer ${id} in first_strike_damage lacks first/double strike on initial state`,
          );
        }
      } else if (step === 'combat_damage' && hadFirstStrikeStep) {
        // After a FS step: only double strike, or creatures without first strike.
        if (hasFirstStrike(obj) && !hasDoubleStrike(obj)) {
          reasons.push(
            `Dealer ${id} in combat_damage has first strike only (not eligible after first-strike step)`,
          );
        }
      }
    }
  }

  return { ok: reasons.length === 0, reasons };
}
