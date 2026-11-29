import type { FinalObjectSnapshot } from '../../game-state/final-objects';
import {
  allDamageEventsFromBundle,
  destroyedObjectIdsInOrder,
} from './narrative-builder';
import type {
  IntegrityValidation,
  IntegrityViolation,
  NarrativeBundle,
} from './types';

export type ValidateExplanationInput = {
  bundle: NarrativeBundle;
  finalObjects: FinalObjectSnapshot[];
  chronologyText: string;
  glossText: string;
};

const DAMAGE_CLAIM_RE =
  /(\d+)\s*(?:de\s+)?dano|deals?\s+(\d+)\s*(?:damage)?|(\d+)\s*damage|causam?\s+dano|causou\s+dano|deal\s+damage|causam\s+dano\s+novamente/gi;

const DENY_STEP_RE =
  /(?:segundo|second)\s+(?:passo|step).{0,40}(?:n[aã]o\s+ocorre|does\s+not\s+occur|n[aã]o\s+acontece|n[aã]o\s+h[aá])|(?:n[aã]o\s+h[aá]|there\s+is\s+no)\s+(?:segundo|second)\s+(?:passo|step)|(?:dano\s+do\s+segundo\s+passo).{0,20}(?:n[aã]o\s+ocorre)/i;

const PLAYER_DAMAGE_RE =
  /(?:dano|damage).{0,40}(?:jogador|player|defensor|defending)|(?:jogador|player|defensor).{0,40}(?:dano|damage|life|vida)/i;

const SEQUENCE_REINVENT_RE =
  /(?:primeiro|first).{0,80}(?:segundo|second).{0,80}(?:causam?|deals?|dano|damage).{0,40}(?:causam?|deals?|dano|damage)/i;

function normalizeId(raw: string): string {
  return raw.trim().toLowerCase();
}

function recordedDamageKey(e: {
  from: string;
  to: string;
  amount: number;
}): string {
  return `${normalizeId(e.from)}>${normalizeId(e.to)}:${e.amount}`;
}

/**
 * Deterministic gloss vs trail integrity checks (LLM is never the sole validator).
 */
export function validateExplanationAgainstTrail(
  input: ValidateExplanationInput,
): IntegrityValidation {
  const violations: IntegrityViolation[] = [];
  const gloss = input.glossText.trim();
  if (!gloss) {
    return { ok: true, violations: [] };
  }

  const recorded = allDamageEventsFromBundle(input.bundle);
  const recordedKeys = new Set(recorded.map(recordedDamageKey));
  const destroyedOrder = destroyedObjectIdsInOrder(input.bundle);
  const destroyedSet = new Set(destroyedOrder.map(normalizeId));

  const zeroAssignmentSteps = input.bundle.steps.filter(
    (s) =>
      s.eventType === 'combat_damage' &&
      s.facts.some((f) => f.type === 'damage_assignments' && f.value === 0),
  );

  // 1 & invented second-step damage: gloss claims creatures deal damage again
  // when a later combat step had zero assignments.
  const claimsDamageAgain =
    /(?:segundo|second)\s+(?:passo|step).{0,100}(?:causam?\s+dano|deals?\s+(?:\d+\s+)?damage|ambas.{0,30}causam|both.{0,30}deal|novamente|again)/i.test(
      gloss,
    ) ||
    /(?:causam?\s+dano|deals?\s+damage).{0,40}(?:novamente|again).{0,40}(?:segundo|second)/i.test(
      gloss,
    );

  if (claimsDamageAgain && zeroAssignmentSteps.length > 0) {
    violations.push({
      code: 'invented_damage',
      detail:
        'Gloss claims damage in a combat damage step that recorded zero assignments',
    });
  }

  // Extract numeric damage claims; require each amount to appear in recorded events.
  const amountClaims: number[] = [];
  for (const match of gloss.matchAll(DAMAGE_CLAIM_RE)) {
    const n = Number(match[1] ?? match[2] ?? match[3]);
    if (Number.isFinite(n) && n > 0) {
      amountClaims.push(n);
    }
  }
  const recordedAmounts = new Set(recorded.map((e) => e.amount));
  for (const amount of amountClaims) {
    if (!recordedAmounts.has(amount)) {
      violations.push({
        code: 'invented_damage',
        detail: `Gloss claims damage amount ${amount} not present in the trail`,
      });
    }
  }

  // 2 — destroyed creature cannot deal damage later (gloss names object id after destroy)
  for (const id of destroyedSet) {
    const dealsAfterDestroy = new RegExp(
      `${id}.{0,40}(?:causa|deals?|dano|damage)|(?:causa|deals?|dano|damage).{0,40}${id}`,
      'i',
    );
    // Only flag if gloss also talks about second step / after destruction.
    if (
      dealsAfterDestroy.test(gloss) &&
      /(?:depois|after|segundo|second|destru|destroy|cemitério|graveyard)/i.test(
        gloss,
      )
    ) {
      violations.push({
        code: 'damage_after_destroyed',
        detail: `Gloss attributes damage to destroyed object ${id} after it left the battlefield`,
      });
    }
  }

  // 3 — illegal recipient: object not on battlefield in finalObjects receiving damage in gloss
  const gyIds = new Set(
    input.finalObjects
      .filter((o) => o.zone !== 'battlefield')
      .map((o) => normalizeId(o.objectId)),
  );
  for (const id of gyIds) {
    const receives = new RegExp(
      `(?:dano|damage).{0,30}${id}|${id}.{0,30}(?:recebe|receives?|takes?)`,
      'i',
    );
    if (receives.test(gloss) && /(?:segundo|second|depois|after)/i.test(gloss)) {
      violations.push({
        code: 'illegal_damage_recipient',
        detail: `Gloss assigns damage to non-battlefield object ${id}`,
      });
    }
  }

  // 4 — must not deny step occurrence when bundle has step_occurred combat steps
  const hasCombatSteps = input.bundle.steps.some(
    (s) =>
      s.eventType === 'combat_damage' &&
      s.facts.some((f) => f.type === 'step_occurred' && f.value === true),
  );
  if (hasCombatSteps && DENY_STEP_RE.test(gloss)) {
    violations.push({
      code: 'denied_step_occurrence',
      detail:
        'Gloss denies that a recorded combat damage step occurred (zero assignments ≠ step skipped)',
    });
  }

  // 5 — blocked, no current blockers, no trample → no player damage claim
  const blockedNoAssign = input.bundle.steps.some((s) =>
    s.facts.some(
      (f) => f.type === 'blocked_attacker_no_current_blockers' && f.value === true,
    ),
  );
  const trailHasPlayerDamage = recorded.some((e) =>
    input.finalObjects.every((o) => normalizeId(o.objectId) !== normalizeId(e.to)),
  );
  // Player ids typically start with p; also check recorded keys
  const anyPlayerHit = recorded.some((e) => /^p\d+$/i.test(e.to));
  if (blockedNoAssign && !anyPlayerHit && PLAYER_DAMAGE_RE.test(gloss)) {
    // Allow mentioning that player does NOT take damage
    if (
      !/(?:n[aã]o|not|zero|nenhum).{0,20}(?:dano|damage|jogador|player)/i.test(
        gloss,
      )
    ) {
      violations.push({
        code: 'blocked_no_trample_player_damage',
        detail:
          'Gloss attributes combat damage to the defending player while the attacker stayed blocked without trample',
      });
    }
  }
  void trailHasPlayerDamage;
  void recordedKeys;

  // 6 — reinvented combat sequence with multiple damage claims when second step is empty
  if (zeroAssignmentSteps.length > 0 && SEQUENCE_REINVENT_RE.test(gloss)) {
    violations.push({
      code: 'reinvented_sequence',
      detail:
        'Gloss reinvents a multi-step damage sequence inconsistent with the trail',
    });
  }

  // 7 — final-state claims
  const bf = input.finalObjects.filter((o) => o.zone === 'battlefield');
  const gy = input.finalObjects.filter((o) => o.zone === 'graveyard');
  if (
    /(?:ambas|both).{0,30}(?:cemitério|graveyard)/i.test(gloss) &&
    gy.length < 2
  ) {
    violations.push({
      code: 'final_state_mismatch',
      detail: 'Gloss claims both creatures in the graveyard; finalObjects disagree',
    });
  }
  if (
    /(?:ambas|both).{0,30}(?:campo|battlefield)/i.test(gloss) &&
    bf.length < input.finalObjects.length &&
    gy.length > 0
  ) {
    violations.push({
      code: 'final_state_mismatch',
      detail:
        'Gloss claims both creatures remain on the battlefield; finalObjects disagree',
    });
  }
  for (const o of bf) {
    if (o.damageMarked > 0) {
      const claimsZeroMarked = new RegExp(
        `${o.objectId}.{0,40}(?:0|zero|sem)\\s*(?:dano|damage)\\s*(?:marcado|marked)`,
        'i',
      );
      if (claimsZeroMarked.test(gloss)) {
        violations.push({
          code: 'final_state_mismatch',
          detail: `Gloss claims ${o.objectId} has no marked damage; finalObjects have ${o.damageMarked}`,
        });
      }
    }
  }

  return { ok: violations.length === 0, violations };
}
