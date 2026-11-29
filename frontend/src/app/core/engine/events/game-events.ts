/**
 * Typed game events emitted by the Rules Engine (distinct from applied mutations).
 */

export type GameEvent =
  | {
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
    };
