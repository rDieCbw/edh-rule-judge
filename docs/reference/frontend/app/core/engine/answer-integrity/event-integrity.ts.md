# `frontend/src/app/core/engine/answer-integrity/event-integrity.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `allDamageEventsFromBundle` ← `validateExplanationAgainstTrail`
- `destroyedObjectIdsInOrder` ← `validateExplanationAgainstTrail`
- `every` ← `validateExplanationAgainstTrail`
- `filter` ← `validateExplanationAgainstTrail`
- `has` ← `validateExplanationAgainstTrail`
- `isFinite` ← `validateExplanationAgainstTrail`
- `map` ← `validateExplanationAgainstTrail`
- `matchAll` ← `validateExplanationAgainstTrail`
- `normalizeId` ← `recordedDamageKey`, `validateExplanationAgainstTrail`
- `Number` ← `validateExplanationAgainstTrail`
- `push` ← `validateExplanationAgainstTrail`
- `some` ← `validateExplanationAgainstTrail`
- `test` ← `validateExplanationAgainstTrail`
- `toLowerCase` ← `normalizeId`
- `trim` ← `normalizeId`, `validateExplanationAgainstTrail`

## Symbols

### `ValidateExplanationInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/engine/answer-integrity/event-integrity.ts:12`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  bundle: NarrativeBundle;
  finalObjects: FinalObjectSnapshot[];
  chronologyText: string;
  glossText: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `normalizeId`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/event-integrity.ts:31`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string`
- **Calls:** `raw.trim()`, `raw.trim().toLowerCase()`
- **Called by:** `recordedDamageKey`, `validateExplanationAgainstTrail`

### `recordedDamageKey`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/event-integrity.ts:35`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `e`: `{
  from: string;
  to: string;
  amount: number;
}`
- **Returns:** `string`
- **Calls:** `normalizeId()`
- **Called by:** see module reverse index / flow diagrams

### `validateExplanationAgainstTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/engine/answer-integrity/event-integrity.ts:46`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `ValidateExplanationInput`
- **Returns:** `IntegrityValidation`
- **Calls:** `/(?:ambas|both).{0,30}(?:campo|battlefield)/i.test()`, `/(?:ambas|both).{0,30}(?:cemitério|graveyard)/i.test()`, `/(?:causam?\s+dano|deals?\s+damage).{0,40}(?:novamente|again).{0,40}(?:segundo|second)/i.test()`, `/(?:depois|after|segundo|second|destru|destroy|cemitério|graveyard)/i.test()`, `/(?:n[aã]o|not|zero|nenhum).{0,20}(?:dano|damage|jogador|player)/i.test()`, `/(?:segundo|second)\s+(?:passo|step).{0,100}(?:causam?\s+dano|deals?\s+(?:\d+\s+)?damage|ambas.{0,30}causam|both.{0,30}deal|novamente|again)/i.test()`, `/(?:segundo|second|depois|after)/i.test()`, `/^p\d+$/i.test()`, `DENY_STEP_RE.test()`, `Number()`, `Number.isFinite()`, `PLAYER_DAMAGE_RE.test()`, `SEQUENCE_REINVENT_RE.test()`, `allDamageEventsFromBundle()`, `amountClaims.push()`, `claimsZeroMarked.test()`, `dealsAfterDestroy.test()`, `destroyedObjectIdsInOrder()`, `destroyedOrder.map()`, `gloss.matchAll()`, `input.bundle.steps.filter()`, `input.bundle.steps.some()`, `input.finalObjects
      .filter((o) => o.zone !== 'battlefield')
      .map()`, `input.finalObjects
      .filter()`, `input.finalObjects.every()`, `input.finalObjects.filter()`, `input.glossText.trim()`, `normalizeId()`, `receives.test()`, `recorded.map()`, `recorded.some()`, `recordedAmounts.has()`, `s.facts.some()`, `violations.push()`
- **Called by:** see module reverse index / flow diagrams
