# `frontend/src/app/core/game-state/board-extract.ts`

Generated API reference. Symbols: **9**.

## Reverse call index (same-file)

- `canonicalizeKeyword` ← `buildGameStateFromBoardExtract`
- `createEmptyGameState` ← `buildGameStateFromBoardExtract`
- `defaultObjectStatus` ← `buildGameStateFromBoardExtract`
- `detectCombatCues` ← `buildGameStateFromBoardExtract`, `goalFromKind`
- `emptyFactLedger` ← `buildGameStateFromBoardExtract`
- `exec` ← `buildGameStateFromBoardExtract`, `extractAnonymousCreatures`
- `extractAnonymousCreatures` ← `buildGameStateFromBoardExtract`
- `filter` ← `buildGameStateFromBoardExtract`
- `findObjectKeywordFact` ← `buildGameStateFromBoardExtract`
- `goalFromKind` ← `buildGameStateFromBoardExtract`
- `includes` ← `buildGameStateFromBoardExtract`, `messageMentionsKeyword`, `windowMentionsKeyword`
- `join` ← `buildGameStateFromBoardExtract`
- `makeCombatAttacker` ← `buildGameStateFromBoardExtract`
- `map` ← `buildGameStateFromBoardExtract`
- `max` ← `extractAnonymousCreatures`
- `messageMentionsKeyword` ← `buildGameStateFromBoardExtract`
- `Number` ← `buildGameStateFromBoardExtract`
- `oracleFromScryfall` ← `buildGameStateFromBoardExtract`
- `placeObject` ← `buildGameStateFromBoardExtract`
- `push` ← `buildGameStateFromBoardExtract`, `extractAnonymousCreatures`
- `slice` ← `buildGameStateFromBoardExtract`, `extractAnonymousCreatures`
- `some` ← `buildGameStateFromBoardExtract`
- `test` ← `buildGameStateFromBoardExtract`, `canonicalizeKeyword`, `detectCombatCues`, `extractAnonymousCreatures`, `messageMentionsKeyword`, `windowMentionsKeyword`
- `toLowerCase` ← `buildGameStateFromBoardExtract`, `canonicalizeKeyword`, `detectCombatCues`, `extractAnonymousCreatures`, `messageMentionsKeyword`, `windowMentionsKeyword`
- `trim` ← `buildGameStateFromBoardExtract`, `canonicalizeKeyword`, `windowMentionsKeyword`
- `upsertFact` ← `buildGameStateFromBoardExtract`
- `validateGameState` ← `buildGameStateFromBoardExtract`
- `windowMentionsKeyword` ← `buildGameStateFromBoardExtract`

## Symbols

### `BoardExtractInput`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/game-state/board-extract.ts:23`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  message: string;
  questionKind?: 'rule_interpretation' | 'state_resolution' | string;
  keywordPhrases?: string[];
  cardNames?: string[];
  cards?: ScryfallCardLike[];
}`
- **Called by:** see module reverse index / flow diagrams

### `extractAnonymousCreatures`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:50`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
- **Returns:** `Array<{
  power: string;
  toughness: string;
  keywords: string[];
  snippet: string;
  /** Lowercased local context around the P/T match (ownership SoT). */
  window: string;
}>`
- **Calls:** `Math.max()`, `keywords.push()`, `out.push()`, `re.exec()`, `rx.test()`, `text
      .slice()`, `text
      .slice(Math.max(0, m.index - 24), m.index + m[0].length + 48)
      .toLowerCase()`
- **Called by:** `buildGameStateFromBoardExtract`

### `windowMentionsKeyword`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:92`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `window`: `string`
  - `english`: `string`
- **Returns:** `boolean`
- **Calls:** `english.trim()`, `english.trim().toLowerCase()`, `name.toLowerCase()`, `rx.test()`, `window.includes()`
- **Called by:** `buildGameStateFromBoardExtract`

### `detectCombatCues`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:102`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
- **Returns:** `{
  hasAttack: boolean;
  hasBlock: boolean;
  /** Explicit attacker/blocker language (not mere “facing in combat”). */
  rolesExplicit: boolean;
}`
- **Calls:** `/\batacando\b|\best[aá]\s+atacando\b|\bataca\b|\battacking\b|\bataca com\b|\bbloqueando\b|\best[aá]\s+bloqueando\b|\bbloquead|\bblocked\b|\bblocking\b|\bbloqueada\b/.test()`, `/\batac|\battack|\bcombat|\bcombate\b|\benfrent/.test()`, `/\bbloque|\bblock|\bdefend/.test()`, `message.toLowerCase()`
- **Called by:** `goalFromKind`, `buildGameStateFromBoardExtract`

### `canonicalizeKeyword`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:119`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `phrase`: `string`
- **Returns:** `{
  english: string;
  ruleId?: string;
}`
- **Calls:** `/deathtouch|toque\s+mort[ií]fero|toque\s+mortal/.test()`, `/double\s*strike|golpe\s+duplo/.test()`, `/first\s*strike|iniciativa/.test()`, `/flying|voar|voadora/.test()`, `/indestructible|indestrut/.test()`, `/trample|atropel/.test()`, `phrase.trim()`, `phrase.trim().toLowerCase()`
- **Called by:** `buildGameStateFromBoardExtract`

### `messageMentionsKeyword`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:145`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
  - `english`: `string`
- **Returns:** `boolean`
- **Calls:** `/deathtouch|toque\s+mort[ií]fero|toque\s+mortal/.test()`, `/double\s*strike|golpe\s+duplo/.test()`, `/first\s*strike|iniciativa/.test()`, `/trample|atropel/.test()`, `english.toLowerCase()`, `message.toLowerCase()`, `t.includes()`
- **Called by:** `buildGameStateFromBoardExtract`

### `goalFromKind`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:163`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `questionKind`: `string | undefined`
  - `message`: `string`
- **Returns:** `QuestionGoalKind`
- **Calls:** `detectCombatCues()`
- **Called by:** `buildGameStateFromBoardExtract`

### `makeCombatAttacker`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:182`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `attackerId`: `string`
  - `defenderPlayerId`: `string`
  - `blockerIds`: `string[]`
- **Returns:** `CombatAttacker`
- **Calls:** *(none in body)*
- **Called by:** `buildGameStateFromBoardExtract`

### `buildGameStateFromBoardExtract`
- **Kind:** function
- **File:** `frontend/src/app/core/game-state/board-extract.ts:204`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `input`: `BoardExtractInput`
- **Returns:** `{
  state: GameState;
  validationOk: boolean;
  validationErrors: string[];
  factLedger: FactLedger;
}`
- **Calls:** `(input.keywordPhrases ?? [])
    .map((k) => k.trim())
    .filter()`, `(input.keywordPhrases ?? [])
    .map()`, `(o.card.typeLine ?? '').toLowerCase()`, `(o.card.typeLine ?? '').toLowerCase().includes()`, `/\bunblocked\b|\bsem bloque|\bnão bloque|\bnao bloque|\bunimped/.test()`, `/^anon_(\d+)$/.exec()`, `Number()`, `c.english.toLowerCase()`, `canonicalizeKeyword()`, `createEmptyGameState()`, `defaultObjectStatus()`, `detectCombatCues()`, `emptyFactLedger()`, `extractAnonymousCreatures()`, `findObjectKeywordFact()`, `globalKeywords.map()`, `goalFromKind()`, `input.message.slice()`, `input.message.toLowerCase()`, `k.toLowerCase()`, `k.trim()`, `keywords.join()`, `makeCombatAttacker()`, `merged.join()`, `merged.push()`, `merged.some()`, `messageMentionsKeyword()`, `oracleFromScryfall()`, `placeObject()`, `state.combat.attackers.some()`, `state.objects.filter()`, `state.objects.map()`, `unknownSlots.push()`, `unknownSlots.some()`, `upsertFact()`, `validateGameState()`, `windowMentionsKeyword()`
- **Called by:** see module reverse index / flow diagrams
