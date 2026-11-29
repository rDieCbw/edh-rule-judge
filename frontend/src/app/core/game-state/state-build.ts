import {
  createEmptyGameState,
  defaultObjectStatus,
  placeObject,
} from './game-state.defaults';
import { validateGameState } from './game-state.schema';
import type {
  CardOraclePayload,
  GameObject,
  GameState,
  QuestionGoalKind,
  UnknownSlot,
} from './game-state.types';

export type ScryfallCardLike = {
  id?: string;
  name?: string;
  mana_cost?: string;
  cmc?: number;
  type_line?: string;
  oracle_text?: string;
  keywords?: string[];
  power?: string | null;
  toughness?: string | null;
  loyalty?: string | null;
  colors?: string[];
  color_identity?: string[];
};

export type GameStateBuildResult = {
  state: GameState;
  validationOk: boolean;
  validationErrors: string[];
};

/** Map a Scryfall-like card payload onto CardOraclePayload. */
export function oracleFromScryfall(card: ScryfallCardLike): CardOraclePayload {
  const typeLine = card.type_line ?? '';
  const types = typeLine
    .split('—')[0]
    ?.split(/\s+/)
    .map((t) => t.trim())
    .filter(Boolean);
  return {
    scryfallId: card.id,
    name: card.name ?? 'Unknown',
    manaCost: card.mana_cost,
    cmc: card.cmc,
    typeLine,
    oracleText: card.oracle_text,
    keywords: card.keywords ?? [],
    power: card.power ?? undefined,
    toughness: card.toughness ?? undefined,
    loyalty: card.loyalty ?? undefined,
    colors: card.colors,
    colorIdentity: card.color_identity,
    cardTypes: types,
  };
}

/**
 * Merge named cards from research into a base snapshot (defaults for silence).
 * Does not invent combat — caller/LLM supplies combat when present in partial.
 */
export function enrichStateWithCards(
  base: GameState,
  cards: ScryfallCardLike[],
  controllerId = 'p0',
): GameState {
  let state = base;
  let i = 0;
  for (const card of cards) {
    if (!card.name) {
      continue;
    }
    const objectId = `obj_${i++}_${(card.id ?? card.name).slice(0, 8)}`;
    const obj: GameObject = {
      objectId,
      zoneChangeCounter: 1,
      zone: 'battlefield',
      controllerId,
      ownerId: controllerId,
      card: oracleFromScryfall(card),
      status: defaultObjectStatus(),
      damageMarked: 0,
      counters: [],
      attachments: [],
    };
    state = placeObject(state, obj);
  }
  return state;
}

/**
 * Heuristic gap classification: only decisive combat/stack slots become unknownSlots.
 * Silence on empty zones stays as defaults (already in createEmptyGameState assumptions).
 */
export function classifyDecisiveGaps(state: GameState): UnknownSlot[] {
  const slots: UnknownSlot[] = [];
  const kind = state.meta.questionGoal.kind;

  if (
    (kind === 'combat_result' || kind === 'general') &&
    state.combat == null &&
    state.objects.some((o) =>
      (o.card.typeLine ?? '').toLowerCase().includes('creature'),
    )
  ) {
    // Creatures on board but no combat map — only if goal is combat
    if (kind === 'combat_result') {
      slots.push({
        id: 'combat_map',
        question: 'Which creatures are attacking and blocking?',
        reason: 'Combat result requires attackers/blockers.',
      });
    }
  }

  for (const obj of state.objects) {
    if (obj.card.name && !obj.card.scryfallId && !obj.card.oracleText) {
      slots.push({
        id: `card_identity:${obj.objectId}`,
        question: `What is the exact card identity for ${obj.card.name}?`,
        reason: 'Named card lacks Scryfall/oracle enrichment.',
      });
    }
  }

  return slots;
}

/** Parse LLM JSON into GameState; fall back to empty + enrich on failure. */
export function parseGameStateBuildResult(
  raw: string,
  fallbackCards: ScryfallCardLike[] = [],
  questionGoal?: { kind: QuestionGoalKind; summary: string },
): GameStateBuildResult {
  try {
    const trimmed = raw.trim();
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    const json =
      start >= 0 && end > start ? trimmed.slice(start, end + 1) : trimmed;
    const parsed = JSON.parse(json) as unknown;
    const validation = validateGameState(parsed);
    if (validation.ok) {
      const state = parsed as GameState;
      const gaps = classifyDecisiveGaps(state);
      state.meta.unknownSlots = [
        ...state.meta.unknownSlots,
        ...gaps.filter(
          (g) => !state.meta.unknownSlots.some((u) => u.id === g.id),
        ),
      ];
      return {
        state,
        validationOk: true,
        validationErrors: [],
      };
    }
  } catch {
    // fall through
  }

  let state = createEmptyGameState({ questionGoal });
  state = enrichStateWithCards(state, fallbackCards);
  state.meta.unknownSlots = classifyDecisiveGaps(state);
  const validation = validateGameState(state);
  return {
    state,
    validationOk: validation.ok,
    validationErrors: validation.errors,
  };
}

/**
 * Deterministic build used when LLM is unavailable: empty defaults + card enrich.
 * Contract tests can compare shape against fixtures after manual combat attach.
 */
export function buildGameStateDeterministic(input: {
  cards?: ScryfallCardLike[];
  questionGoal?: { kind: QuestionGoalKind; summary: string };
  partial?: Partial<GameState>;
}): GameStateBuildResult {
  let state = createEmptyGameState({ questionGoal: input.questionGoal });
  if (input.partial?.combat) {
    state.combat = input.partial.combat;
  }
  if (input.partial?.turn) {
    state.turn = { ...state.turn, ...input.partial.turn };
  }
  if (input.partial?.meta?.questionGoal) {
    state.meta.questionGoal = input.partial.meta.questionGoal;
  }
  state = enrichStateWithCards(state, input.cards ?? []);
  // If partial provided full objects, prefer them
  if (input.partial?.objects && input.partial.objects.length > 0) {
    state = {
      ...state,
      ...input.partial,
      meta: {
        ...state.meta,
        ...(input.partial.meta ?? {}),
        assumptions: [
          ...state.meta.assumptions,
          ...(input.partial.meta?.assumptions ?? []),
        ],
        unknownSlots: input.partial.meta?.unknownSlots ?? [],
      },
    } as GameState;
  }
  state.meta.unknownSlots = [
    ...state.meta.unknownSlots,
    ...classifyDecisiveGaps(state),
  ];
  const validation = validateGameState(state);
  return {
    state,
    validationOk: validation.ok,
    validationErrors: validation.errors,
  };
}

/** Structural keys the state-fill contract must preserve (fixture alignment). */
export function gameStateContractKeys(state: GameState): string[] {
  return [
    'meta.schemaVersion',
    'meta.questionGoal',
    'meta.assumptions',
    'meta.unknownSlots',
    'turn',
    'players',
    'objects',
    'stack',
    'combat',
    'pendingTriggers',
    'continuousEffects',
  ].filter((k) => {
    const [root] = k.split('.');
    return root in state;
  });
}
