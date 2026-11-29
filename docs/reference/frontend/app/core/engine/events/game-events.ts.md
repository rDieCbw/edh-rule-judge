# `frontend/src/app/core/engine/events/game-events.ts`

Generated API reference. Symbols: **1**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `GameEvent`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/events/game-events.ts:5`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| {
      type: 'COMBAT_DAMAGE_ASSIGNED';
      step: string;
      assignments: Array<{ from: string; to: string; amount: number }>;
      ruleRefs: string[];
    }
  | {
      type: 'COMBAT_DAMAGE_DEALT';
      step: string;
      damage: Array<{ from: string; to: string; amount: number }>;
      ruleRefs: string[];
    }
  | {
      type: 'OBJECT_DESTROYED';
      objectId: string;
      cause: string;
      ruleRefs: string[];
    }
  | {
      type: 'ZONE_CHANGED';
      objectId: string;
      from: string;
      to: string;
      ruleRefs: string[];
    }
  | {
      type: 'SBA_PASS';
      ruleRefs: string[];
      applied: number;
    }
  | {
      type: 'STEP_ADVANCED';
      from: string;
      to: string;
      ruleRefs: string[];
    }`
- **Called by:** see module reverse index / flow diagrams
