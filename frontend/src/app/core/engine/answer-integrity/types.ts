import type {
  ResolveOutcome,
  ResolutionTrail,
} from '../../game-state/game-state.types';
import type { FinalObjectSnapshot } from '../../game-state/final-objects';

/** Atomic claim derived from a ResolutionTrail step (no invention). */
export type NarrativeFactType =
  | 'step_occurred'
  | 'damage_assignments'
  | 'damage_event'
  | 'object_damage_after'
  | 'object_destroyed'
  | 'zone_change'
  | 'blocked_attacker_no_current_blockers'
  | 'priority_window'
  | 'players_passed'
  | 'phase_advance';

export type NarrativeFact = {
  type: NarrativeFactType;
  value: unknown;
};

export type NarrativeEventType =
  | 'combat_damage'
  | 'sba'
  | 'priority'
  | 'step_advance'
  | 'other';

/** One trail step projected into structured narrative facts. */
export type NarrativeStep = {
  stepId: string;
  eventType: NarrativeEventType;
  facts: NarrativeFact[];
  sourceRuleRefs: string[];
  /** Original trail step summary (for debugging / prompts). */
  summary: string;
};

export type NarrativeBundle = {
  steps: NarrativeStep[];
  finalObjects: FinalObjectSnapshot[];
  citedRuleRefs: string[];
  outcome: ResolveOutcome;
};

export type IntegrityViolationCode =
  | 'invented_damage'
  | 'damage_after_destroyed'
  | 'illegal_damage_recipient'
  | 'denied_step_occurrence'
  | 'blocked_no_trample_player_damage'
  | 'reinvented_sequence'
  | 'final_state_mismatch';

export type IntegrityViolation = {
  code: IntegrityViolationCode;
  detail: string;
};

export type IntegrityValidation = {
  ok: boolean;
  violations: IntegrityViolation[];
};

export type FinalAnswerSource =
  | 'deterministic_narrative'
  | 'llm_enrichment'
  | 'deterministic_fallback'
  | 'markdown_stream'
  | 'markdown_fallback';

export type ProcessingResult = {
  resolution: {
    status: ResolveOutcome;
    trailValidation: 'valid' | 'invalid';
  };
  generation: {
    status: 'completed' | 'failed' | 'skipped';
    finishReason: string | null;
    /** Model completion tokens when known; otherwise null (do not use char length). */
    generatedTokens: number | null;
    latencyMs: number;
  };
  explanation: {
    status: 'complete' | 'partial' | 'failed' | 'skipped';
    integrityOk: boolean;
    citationStatus: 'complete' | 'partial' | 'missing';
    missingRuleRefs: string[];
  };
  output: {
    finalAnswerSource: FinalAnswerSource;
  };
};

export type BuildNarrativeInput = {
  trail: ResolutionTrail;
  finalObjects: FinalObjectSnapshot[];
};
