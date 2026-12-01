import {
  emptyFactLedger,
  findObjectKeywordFact,
  upsertFact,
  type FactLedger,
} from '../facts/fact-ledger';
import {
  createEmptyGameState,
  defaultObjectStatus,
  placeObject,
} from './game-state.defaults';
import { validateGameState } from './game-state.schema';
import type {
  CombatAttacker,
  GameObject,
  GameState,
  QuestionGoalKind,
  UnknownSlot,
} from './game-state.types';
import type { ScryfallCardLike } from './state-build';
import { oracleFromScryfall } from './state-build';

export type BoardExtractInput = {
  message: string;
  questionKind?: 'rule_interpretation' | 'state_resolution' | string;
  keywordPhrases?: string[];
  cardNames?: string[];
  cards?: ScryfallCardLike[];
};

const PT_RE = /(\d+)\s*\/\s*(\d+)/g;

/** Shared ability hint patterns (EN + PT aliases). */
const ABILITY_HINTS: Array<[RegExp, string]> = [
  [/\bdouble\s*strike\b|\bgolpe\s+duplo\b/i, 'Double strike'],
  [/\bfirst\s*strike\b|\biniciativa\b/i, 'First strike'],
  [/\btrample\b|\batropel/i, 'Trample'],
  [
    /\bdeathtouch\b|\btoque\s+mort[ií]fero\b|\btoque\s+mortal\b/i,
    'Deathtouch',
  ],
  [/\bindestructible\b|\bindestrut/i, 'Indestructible'],
  [/\bflying\b|\bvoar\b|\bvoadora\b/i, 'Flying'],
];

/**
 * Heuristic board facts from natural language (anonymous N/N creatures + nearby abilities).
 * `window` is the local text span used for per-object keyword attribution.
 */
export function extractAnonymousCreatures(message: string): Array<{
  power: string;
  toughness: string;
  keywords: string[];
  snippet: string;
  /** Lowercased local context around the P/T match (ownership SoT). */
  window: string;
}> {
  const out: Array<{
    power: string;
    toughness: string;
    keywords: string[];
    snippet: string;
    window: string;
  }> = [];
  const text = message;
  let m: RegExpExecArray | null;
  const re = new RegExp(PT_RE.source, 'g');
  while ((m = re.exec(text)) !== null) {
    const power = m[1]!;
    const toughness = m[2]!;
    const window = text
      .slice(Math.max(0, m.index - 24), m.index + m[0].length + 48)
      .toLowerCase();
    const keywords: string[] = [];
    for (const [rx, name] of ABILITY_HINTS) {
      if (rx.test(window)) {
        keywords.push(name);
      }
    }
    out.push({
      power,
      toughness,
      keywords,
      snippet: m[0],
      window,
    });
  }
  return out;
}

/** True if a local extract window mentions this English keyword (or its aliases). */
function windowMentionsKeyword(window: string, english: string): boolean {
  const e = english.trim().toLowerCase();
  for (const [rx, name] of ABILITY_HINTS) {
    if (name.toLowerCase() === e && rx.test(window)) {
      return true;
    }
  }
  return window.includes(e);
}

function detectCombatCues(message: string): {
  hasAttack: boolean;
  hasBlock: boolean;
  /** Explicit attacker/blocker language (not mere “facing in combat”). */
  rolesExplicit: boolean;
} {
  const t = message.toLowerCase();
  const hasAttack = /\batac|\battack|\bcombat|\bcombate\b|\benfrent/.test(t);
  const hasBlock = /\bbloque|\bblock|\bdefend/.test(t);
  const rolesExplicit =
    /\batacando\b|\best[aá]\s+atacando\b|\bataca\b|\battacking\b|\bataca com\b|\bbloqueando\b|\best[aá]\s+bloqueando\b|\bbloquead|\bblocked\b|\bblocking\b|\bbloqueada\b/.test(
      t,
    );
  return { hasAttack, hasBlock, rolesExplicit };
}

/** Map glossary / localized phrases to English CR keyword + optional rule id. */
function canonicalizeKeyword(phrase: string): {
  english: string;
  ruleId?: string;
} {
  const p = phrase.trim().toLowerCase();
  if (/double\s*strike|golpe\s+duplo/.test(p)) {
    return { english: 'Double strike', ruleId: '702.4' };
  }
  if (/first\s*strike|iniciativa/.test(p)) {
    return { english: 'First strike', ruleId: '702.7' };
  }
  if (/trample|atropel/.test(p)) {
    return { english: 'Trample', ruleId: '702.19' };
  }
  if (/deathtouch|toque\s+mort[ií]fero|toque\s+mortal/.test(p)) {
    return { english: 'Deathtouch', ruleId: '702.2' };
  }
  if (/indestructible|indestrut/.test(p)) {
    return { english: 'Indestructible', ruleId: '702.12' };
  }
  if (/flying|voar|voadora/.test(p)) {
    return { english: 'Flying', ruleId: '702.9' };
  }
  return { english: phrase.trim() };
}

function messageMentionsKeyword(message: string, english: string): boolean {
  const t = message.toLowerCase();
  const e = english.toLowerCase();
  if (e === 'double strike') {
    return /double\s*strike|golpe\s+duplo/.test(t);
  }
  if (e === 'first strike') {
    return /first\s*strike|iniciativa/.test(t);
  }
  if (e === 'trample') {
    return /trample|atropel/.test(t);
  }
  if (e === 'deathtouch') {
    return /deathtouch|toque\s+mort[ií]fero|toque\s+mortal/.test(t);
  }
  return t.includes(e);
}

function goalFromKind(
  questionKind: string | undefined,
  message: string,
): QuestionGoalKind {
  const cues = detectCombatCues(message);
  // User-stated attack/block roles drive combat_result even when classify
  // fell back to rule_interpretation (safeClassifyFallback).
  if (cues.rolesExplicit || (cues.hasAttack && cues.hasBlock)) {
    return 'combat_result';
  }
  if (questionKind === 'state_resolution') {
    if (cues.hasAttack || cues.hasBlock) {
      return 'combat_result';
    }
    return 'sba_outcome';
  }
  return 'general';
}

function makeCombatAttacker(
  attackerId: string,
  defenderPlayerId: string,
  blockerIds: string[],
): CombatAttacker {
  const blocked = blockerIds.length > 0;
  return {
    attackerId,
    defenderId: defenderPlayerId,
    defender: { kind: 'player', id: defenderPlayerId },
    wasBlocked: blocked,
    declaredBlockerIds: [...blockerIds],
    currentBlockerIds: [...blockerIds],
    blockers: [...blockerIds],
  };
}

/**
 * Build a GameState for judge turns: anonymous creatures + optional Scryfall cards.
 * state_resolution with zero objects is invalid.
 * Ambiguous combat roles → unknownSlots (no silent invent of blockers: []).
 */
export function buildGameStateFromBoardExtract(
  input: BoardExtractInput,
): {
  state: GameState;
  validationOk: boolean;
  validationErrors: string[];
  factLedger: FactLedger;
} {
  const goalKind = goalFromKind(input.questionKind, input.message);
  let ledger = emptyFactLedger();
  let state = createEmptyGameState({
    questionGoal: {
      kind: goalKind,
      summary: input.message.slice(0, 240),
    },
    // Do not invent “zones empty” / “no combat” / “tokens” as confirmed facts.
    assumptions: [],
  });

  if (goalKind === 'combat_result') {
    state.turn.phase = 'combat';
    state.turn.step = 'first_strike_damage';
  }

  const anonymous = extractAnonymousCreatures(input.message);
  const globalKeywords = (input.keywordPhrases ?? [])
    .map((k) => k.trim())
    .filter(Boolean);

  // anon index → local window (for scoping entity-extract keywordPhrases).
  const anonWindows: string[] = [];

  let idx = 0;
  for (const anon of anonymous) {
    const id = `anon_${idx}`;
    const isFirst = idx === 0;
    anonWindows[idx] = anon.window;
    idx += 1;
    const keywords = [...anon.keywords];
    ledger = upsertFact(ledger, {
      id: `obj.${id}.pt`,
      field: `objects.${id}.power_toughness`,
      status: 'known',
      source: 'user',
      value: { power: anon.power, toughness: anon.toughness },
      decisive: true,
    });
    for (const kw of keywords) {
      const canon = canonicalizeKeyword(kw);
      ledger = upsertFact(ledger, {
        id: `obj.${id}.kw.${canon.english}`,
        field: `objects.${id}.keywords`,
        status: 'known',
        source: 'user',
        value: canon.english,
        decisive: true,
        canonicalization: {
          source: 'glossary',
          englishCanonical: canon.english,
          ruleId: canon.ruleId,
        },
      });
    }
    ledger = upsertFact(ledger, {
      id: `obj.${id}.token`,
      field: `objects.${id}.isToken`,
      status: 'unknown',
      source: 'inference',
      reason: 'Anonymous N/N is an abstract creature, not presumed to be a token',
      decisive: false,
    });
    const obj: GameObject = {
      objectId: id,
      zoneChangeCounter: 1,
      zone: 'battlefield',
      controllerId: isFirst ? 'p0' : 'p1',
      ownerId: isFirst ? 'p0' : 'p1',
      card: {
        name: `${anon.power}/${anon.toughness} Creature`,
        typeLine: 'Creature',
        oracleText: keywords.join(', '),
        keywords,
        power: anon.power,
        toughness: anon.toughness,
        cardTypes: ['Creature'],
      },
      status: {
        ...defaultObjectStatus(),
        tapped: isFirst,
      },
      damageMarked: 0,
      counters: [],
      attachments: [],
    };
    state = placeObject(state, obj);
  }

  for (const card of input.cards ?? []) {
    if (!card.name) {
      continue;
    }
    const id = `sf_${idx++}`;
    const obj: GameObject = {
      objectId: id,
      zoneChangeCounter: 1,
      zone: 'battlefield',
      controllerId: 'p0',
      ownerId: 'p0',
      card: oracleFromScryfall(card),
      status: defaultObjectStatus(),
      damageMarked: 0,
      counters: [],
      attachments: [],
    };
    state = placeObject(state, obj);
    ledger = upsertFact(ledger, {
      id: `obj.${id}.name`,
      field: `objects.${id}.name`,
      status: 'known',
      source: 'oracle_api',
      value: card.name,
      decisive: true,
    });
  }

  // Scope entity-extract keywordPhrases to objects whose local window mentions them.
  // Never broadcast every phrase onto every object (that caused FS+DT on both anons).
  if (globalKeywords.length > 0 && anonWindows.length > 0) {
    const canonList = globalKeywords.map((g) => ({
      raw: g,
      ...canonicalizeKeyword(g),
    }));
    state = {
      ...state,
      objects: state.objects.map((o) => {
        const anonIdx = /^anon_(\d+)$/.exec(o.objectId);
        if (!anonIdx) {
          return o;
        }
        const win = anonWindows[Number(anonIdx[1])] ?? '';
        const existing = o.card.keywords ?? [];
        const merged = [...existing];
        for (const c of canonList) {
          if (!windowMentionsKeyword(win, c.english)) {
            continue;
          }
          if (
            !merged.some((k) => k.toLowerCase() === c.english.toLowerCase())
          ) {
            merged.push(c.english);
          }
        }
        return {
          ...o,
          card: {
            ...o.card,
            keywords: merged,
            oracleText: merged.join(', '),
          },
        };
      }),
    };
    for (let ai = 0; ai < anonWindows.length; ai += 1) {
      const objectId = `anon_${ai}`;
      const win = anonWindows[ai] ?? '';
      for (const c of canonList) {
        if (!windowMentionsKeyword(win, c.english)) {
          continue;
        }
        const userAsserted = messageMentionsKeyword(input.message, c.english);
        const existing = findObjectKeywordFact(ledger, objectId, c.english);
        const canonMeta = {
          source: 'glossary' as const,
          englishCanonical: c.english,
          ruleId: c.ruleId,
        };
        if (existing) {
          ledger = upsertFact(ledger, {
            ...existing,
            id: `obj.${objectId}.kw.${c.english}`,
            value: c.english,
            source:
              existing.source === 'glossary' && userAsserted
                ? 'user'
                : existing.source,
            canonicalization: canonMeta,
          });
        } else {
          ledger = upsertFact(ledger, {
            id: `obj.${objectId}.kw.${c.english}`,
            field: `objects.${objectId}.keywords`,
            status: 'known',
            source: userAsserted ? 'user' : 'glossary',
            value: c.english,
            decisive: true,
            canonicalization: canonMeta,
          });
        }
      }
    }
  }

  ledger = upsertFact(ledger, {
    id: 'zones.unmentioned',
    field: 'zones.unmentioned',
    status: 'unknown',
    source: 'inference',
    reason: 'Unmentioned zones are unknown, not assumed empty',
    decisive: false,
  });

  const cues = detectCombatCues(input.message);
  const bfCreatures = state.objects.filter((o) =>
    (o.card.typeLine ?? '').toLowerCase().includes('creature'),
  );
  const unknownSlots: UnknownSlot[] = [...state.meta.unknownSlots];

  if (goalKind === 'combat_result' && bfCreatures.length >= 2 && cues.hasAttack) {
    const attacker = bfCreatures[0];
    const other = bfCreatures[1];
    // Explicit attack/block language → known user fact. Mere “enfrentando/combat” → unknown.
    const rolesDeclared = cues.rolesExplicit || cues.hasBlock;

    if (rolesDeclared) {
      let next = state;
      next = placeObject(next, {
        ...attacker,
        controllerId: 'p0',
        ownerId: 'p0',
        status: { ...attacker.status, tapped: true },
      });
      next = placeObject(next, {
        ...other,
        controllerId: 'p1',
        ownerId: 'p1',
        status: { ...other.status, tapped: false },
      });
      const useBlockers = cues.hasBlock ? [other.objectId] : [];
      next.combat = {
        attackers: [makeCombatAttacker(attacker.objectId, 'p1', useBlockers)],
      };
      // Mention-order is only a binding heuristic; the attack/block roles themselves are user-asserted.
      ledger = upsertFact(ledger, {
        id: 'combat.roles',
        field: 'combat.attackers',
        status: 'known',
        source: 'user',
        value: {
          attackerId: attacker.objectId,
          blockers: useBlockers,
        },
        reason:
          'Attacker/blocker roles stated with explicit attack/block language',
        decisive: true,
      });
      state = next;
    } else {
      ledger = upsertFact(ledger, {
        id: 'combat.roles',
        field: 'combat.attackers',
        status: 'unknown',
        source: 'inference',
        reason:
          'Combat is mentioned but attacker/blocker roles were not stated explicitly',
        decisive: true,
      });
      unknownSlots.push({
        id: 'combat_roles',
        question:
          'Which creature is attacking, and which (if any) is blocking?',
        reason: 'Combat result requires an explicit attacker/blocker map',
      });
      state.combat = null;
    }
  }

  const isStateResolution = input.questionKind === 'state_resolution';

  if (isStateResolution && state.objects.length === 0) {
    unknownSlots.push({
      id: 'creature_identities',
      question: 'Which creatures (power/toughness and abilities) are involved?',
      reason: 'state_resolution requires board objects',
    });
  }

  if (
    goalKind === 'combat_result' &&
    state.objects.length >= 1 &&
    state.combat == null &&
    !unknownSlots.some((s) => s.id === 'combat_roles')
  ) {
    unknownSlots.push({
      id: 'combat_map',
      question: 'Which creatures are attacking and which are blocking?',
      reason: 'Combat result requires an attacker/blocker map',
    });
  }

  // Combat map present with empty blockers while ≥2 creatures → decisive gap unless unblocked was explicit.
  if (
    state.combat &&
    state.combat.attackers.some((a) => a.declaredBlockerIds.length === 0) &&
    bfCreatures.length >= 2 &&
    !/\bunblocked\b|\bsem bloque|\bnão bloque|\bnao bloque|\bunimped/.test(
      input.message.toLowerCase(),
    )
  ) {
    if (!unknownSlots.some((s) => s.id === 'combat_roles')) {
      unknownSlots.push({
        id: 'combat_roles',
        question: 'Is the attacker blocked? If so, by which creature?',
        reason: 'Empty blockers with multiple creatures is decisive for combat damage',
      });
      ledger = upsertFact(ledger, {
        id: 'combat.blockers',
        field: 'combat.blockers',
        status: 'unknown',
        source: 'inference',
        decisive: true,
        reason: 'Multiple creatures present but no blockers declared',
      });
    }
  }

  state.meta.unknownSlots = unknownSlots;

  const structural = validateGameState(state);
  const emptyForbidden =
    isStateResolution && state.objects.length === 0 && structural.ok;
  const validationOk = structural.ok && !emptyForbidden;
  const validationErrors = [
    ...structural.errors,
    ...(emptyForbidden
      ? ['state_resolution snapshot must include at least one object']
      : []),
  ];

  return { state, validationOk, validationErrors, factLedger: ledger };
}
