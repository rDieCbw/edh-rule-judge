# `frontend/src/app/core/engine/answer-integrity/types.ts`

Generated API reference. Symbols: **10**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `NarrativeFactType`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:8`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'step_occurred'
  | 'damage_assignments'
  | 'damage_event'
  | 'object_damage_after'
  | 'object_destroyed'
  | 'zone_change'
  | 'blocked_attacker_no_current_blockers'
  | 'priority_window'
  | 'players_passed'
  | 'phase_advance'`
- **Called by:** see module reverse index / flow diagrams

### `NarrativeFact`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:20`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  type: NarrativeFactType;
  value: unknown;
}`
- **Called by:** see module reverse index / flow diagrams

### `NarrativeEventType`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:25`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'combat_damage'
  | 'sba'
  | 'priority'
  | 'step_advance'
  | 'other'`
- **Called by:** see module reverse index / flow diagrams

### `NarrativeStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:33`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  stepId: string;
  eventType: NarrativeEventType;
  facts: NarrativeFact[];
  sourceRuleRefs: string[];
  /** Original trail step summary (for debugging / prompts). */
  summary: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `NarrativeBundle`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:42`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  steps: NarrativeStep[];
  finalObjects: FinalObjectSnapshot[];
  citedRuleRefs: string[];
  outcome: ResolveOutcome;
}`
- **Called by:** see module reverse index / flow diagrams

### `IntegrityViolationCode`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:49`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'invented_damage'
  | 'damage_after_destroyed'
  | 'illegal_damage_recipient'
  | 'denied_step_occurrence'
  | 'blocked_no_trample_player_damage'
  | 'reinvented_sequence'
  | 'final_state_mismatch'`
- **Called by:** see module reverse index / flow diagrams

### `IntegrityViolation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:58`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  code: IntegrityViolationCode;
  detail: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `IntegrityValidation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:63`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ok: boolean;
  violations: IntegrityViolation[];
}`
- **Called by:** see module reverse index / flow diagrams

### `ProcessingResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:68`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  resolution: {
    status: ResolveOutcome;
    trailValidation: 'valid' | 'invalid';
  };
  explanation: {
    status: 'complete' | 'partial' | 'failed';
    citationStatus: 'complete' | 'partial' | 'missing';
    missingRuleRefs: string[];
  };
}`
- **Called by:** see module reverse index / flow diagrams

### `BuildNarrativeInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/types.ts:80`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  trail: ResolutionTrail;
  finalObjects: FinalObjectSnapshot[];
}`
- **Called by:** see module reverse index / flow diagrams
