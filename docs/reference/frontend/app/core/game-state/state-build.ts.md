# `frontend/src/app/core/game-state/state-build.ts`

Generated API reference. Symbols: **8**.

## Reverse call index (same-file)

- `classifyDecisiveGaps` ← `buildGameStateDeterministic`, `parseGameStateBuildResult`
- `createEmptyGameState` ← `buildGameStateDeterministic`, `parseGameStateBuildResult`
- `defaultObjectStatus` ← `enrichStateWithCards`
- `enrichStateWithCards` ← `buildGameStateDeterministic`, `parseGameStateBuildResult`
- `filter` ← `gameStateContractKeys`, `oracleFromScryfall`, `parseGameStateBuildResult`
- `includes` ← `classifyDecisiveGaps`
- `indexOf` ← `parseGameStateBuildResult`
- `lastIndexOf` ← `parseGameStateBuildResult`
- `map` ← `oracleFromScryfall`
- `oracleFromScryfall` ← `enrichStateWithCards`
- `parse` ← `parseGameStateBuildResult`
- `placeObject` ← `enrichStateWithCards`
- `push` ← `classifyDecisiveGaps`
- `slice` ← `enrichStateWithCards`, `parseGameStateBuildResult`
- `some` ← `classifyDecisiveGaps`, `parseGameStateBuildResult`
- `split` ← `gameStateContractKeys`, `oracleFromScryfall`
- `toLowerCase` ← `classifyDecisiveGaps`
- `trim` ← `oracleFromScryfall`, `parseGameStateBuildResult`
- `validateGameState` ← `buildGameStateDeterministic`, `parseGameStateBuildResult`

## Symbols

### `ScryfallCardLike`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/state-build.ts:15`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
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
}`
- **Called by:** see module reverse index / flow diagrams

### `GameStateBuildResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/state-build.ts:30`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  state: GameState;
  validationOk: boolean;
  validationErrors: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `oracleFromScryfall`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:37`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `card`: `ScryfallCardLike`
- **Returns:** `CardOraclePayload`
- **Calls:** `t.trim()`, `typeLine
    .split('—')[0]
    ?.split()`, `typeLine
    .split('—')[0]
    ?.split(/\s+/)
    .map((t) => t.trim())
    .filter()`, `typeLine
    .split('—')[0]
    ?.split(/\s+/)
    .map()`, `typeLine
    .split()`
- **Called by:** `enrichStateWithCards`

### `enrichStateWithCards`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:65`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `base`: `GameState`
  - `cards`: `ScryfallCardLike[]`
  - `controllerId`: `string` — (optional) default='p0'
- **Returns:** `GameState`
- **Calls:** `(card.id ?? card.name).slice()`, `defaultObjectStatus()`, `oracleFromScryfall()`, `placeObject()`
- **Called by:** `parseGameStateBuildResult`, `buildGameStateDeterministic`

### `classifyDecisiveGaps`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:98`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `UnknownSlot[]`
- **Calls:** `(o.card.typeLine ?? '').toLowerCase()`, `(o.card.typeLine ?? '').toLowerCase().includes()`, `slots.push()`, `state.objects.some()`
- **Called by:** `parseGameStateBuildResult`, `buildGameStateDeterministic`

### `parseGameStateBuildResult`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:133`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
  - `fallbackCards`: `ScryfallCardLike[]` — (optional) default=[]
  - `questionGoal`: `{ kind: QuestionGoalKind; summary: string }` — (optional)
- **Returns:** `GameStateBuildResult`
- **Calls:** `JSON.parse()`, `classifyDecisiveGaps()`, `createEmptyGameState()`, `enrichStateWithCards()`, `gaps.filter()`, `raw.trim()`, `state.meta.unknownSlots.some()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`, `validateGameState()`
- **Called by:** see module reverse index / flow diagrams

### `buildGameStateDeterministic`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:180`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `{
  cards?: ScryfallCardLike[];
  questionGoal?: { kind: QuestionGoalKind; summary: string };
  partial?: Partial<GameState>;
}`
- **Returns:** `GameStateBuildResult`
- **Calls:** `classifyDecisiveGaps()`, `createEmptyGameState()`, `enrichStateWithCards()`, `validateGameState()`
- **Called by:** see module reverse index / flow diagrams

### `gameStateContractKeys`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/state-build.ts:225`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `state`: `GameState`
- **Returns:** `string[]`
- **Calls:** `[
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
  ].filter()`, `k.split()`
- **Called by:** see module reverse index / flow diagrams
