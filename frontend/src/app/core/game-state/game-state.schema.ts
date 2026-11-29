import { GAME_STATE_SCHEMA_VERSION, type GameState } from './game-state.types';
import { ALL_ZONES } from './game-state.defaults';

export type GameStateValidation = {
  ok: boolean;
  errors: string[];
};

function isRecord(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null && !Array.isArray(v);
}

function isString(v: unknown): v is string {
  return typeof v === 'string';
}

function isNumber(v: unknown): v is number {
  return typeof v === 'number' && Number.isFinite(v);
}

/** Structural validation of a GameState snapshot (not rules legality). */
export function validateGameState(raw: unknown): GameStateValidation {
  const errors: string[] = [];
  if (!isRecord(raw)) {
    return { ok: false, errors: ['GameState must be an object'] };
  }
  if (!isRecord(raw['meta'])) {
    errors.push('meta required');
  } else {
    const meta = raw['meta'];
    if (meta['schemaVersion'] !== GAME_STATE_SCHEMA_VERSION) {
      errors.push(`schemaVersion must be ${GAME_STATE_SCHEMA_VERSION}`);
    }
    if (!isRecord(meta['questionGoal'])) {
      errors.push('meta.questionGoal required');
    }
    if (!Array.isArray(meta['assumptions'])) {
      errors.push('meta.assumptions must be an array');
    }
    if (!Array.isArray(meta['unknownSlots'])) {
      errors.push('meta.unknownSlots must be an array');
    }
  }
  if (!isRecord(raw['turn'])) {
    errors.push('turn required');
  } else {
    const turn = raw['turn'];
    for (const key of [
      'turnNumber',
      'activePlayerId',
      'priorityPlayerId',
      'phase',
      'step',
    ]) {
      if (turn[key] === undefined) {
        errors.push(`turn.${key} required`);
      }
    }
  }
  if (!Array.isArray(raw['players']) || raw['players'].length < 1) {
    errors.push('players must be a non-empty array');
  } else {
    for (const [i, p] of (raw['players'] as unknown[]).entries()) {
      if (!isRecord(p) || !isString(p['id'])) {
        errors.push(`players[${i}].id required`);
        continue;
      }
      if (!isNumber(p['life'])) {
        errors.push(`players[${i}].life required`);
      }
      if (!isRecord(p['zones'])) {
        errors.push(`players[${i}].zones required`);
      } else {
        for (const z of ALL_ZONES) {
          if (!Array.isArray((p['zones'] as Record<string, unknown>)[z])) {
            errors.push(`players[${i}].zones.${z} must be an array`);
          }
        }
      }
    }
  }
  if (!Array.isArray(raw['objects'])) {
    errors.push('objects must be an array');
  }
  if (!Array.isArray(raw['stack'])) {
    errors.push('stack must be an array');
  }
  if (!Array.isArray(raw['pendingTriggers'])) {
    errors.push('pendingTriggers must be an array');
  }
  if (!Array.isArray(raw['continuousEffects'])) {
    errors.push('continuousEffects must be an array');
  }
  if (raw['combat'] !== null && raw['combat'] !== undefined && !isRecord(raw['combat'])) {
    errors.push('combat must be null or an object');
  }

  // Referential integrity: zone membership ⊆ objects
  if (errors.length === 0) {
    const state = raw as unknown as GameState;
    const ids = new Set(state.objects.map((o) => o.objectId));
    for (const player of state.players) {
      for (const zone of ALL_ZONES) {
        for (const oid of player.zones[zone]) {
          if (!ids.has(oid)) {
            errors.push(
              `player ${player.id} zone ${zone} references missing object ${oid}`,
            );
          }
        }
      }
    }
    for (const obj of state.objects) {
      if (!state.players.some((p) => p.id === obj.controllerId)) {
        errors.push(`object ${obj.objectId} has unknown controller`);
      }
      if (!state.players.some((p) => p.id === obj.ownerId)) {
        errors.push(`object ${obj.objectId} has unknown owner`);
      }
    }
  }

  return { ok: errors.length === 0, errors };
}

/** JSON Schema-like document for LLM / docs (informational). */
export const gameStateJsonSchema = {
  $id: 'magic-ai.GameState',
  type: 'object',
  required: [
    'meta',
    'turn',
    'players',
    'objects',
    'stack',
    'combat',
    'pendingTriggers',
    'continuousEffects',
  ],
  properties: {
    meta: { type: 'object' },
    turn: { type: 'object' },
    players: { type: 'array' },
    objects: { type: 'array' },
    stack: { type: 'array' },
    combat: { type: ['object', 'null'] },
    pendingTriggers: { type: 'array' },
    continuousEffects: { type: 'array' },
  },
} as const;
