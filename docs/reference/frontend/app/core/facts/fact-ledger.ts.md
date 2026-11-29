# `frontend/src/app/core/facts/fact-ledger.ts`

Generated API reference. Symbols: **10**.

## Reverse call index (same-file)

- `filter` ← `decisiveUnknowns`, `upsertFact`
- `find` ← `findObjectKeywordFact`, `knownValue`
- `includes` ← `findObjectKeywordFact`
- `startsWith` ← `findObjectKeywordFact`
- `String` ← `findObjectKeywordFact`
- `toLowerCase` ← `findObjectKeywordFact`
- `trim` ← `findObjectKeywordFact`

## Symbols

### `FactSource`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:6`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| 'user'
  | 'oracle_api'
  | 'glossary'
  | 'inference'
  | 'engine'
  | 'assumption'`
- **Called by:** see module reverse index / flow diagrams

### `FactStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:14`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'known' | 'inferred' | 'unknown' | 'assumed'`
- **Called by:** see module reverse index / flow diagrams

### `FactCanonicalization`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:17`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  source: 'glossary';
  englishCanonical?: string;
  ruleId?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `BoardFact`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:23`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  field: string;
  status: FactStatus;
  /** Who asserted the board fact (user / API / inference). */
  source: FactSource;
  value?: unknown;
  reason?: string;
  /** When true, absence/uncertainty must clarify or Conditional. */
  decisive: boolean;
  /** Optional normalization metadata (does not replace `source`). */
  canonicalization?: FactCanonicalization;
}`
- **Called by:** see module reverse index / flow diagrams

### `FactLedger`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:37`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  facts: BoardFact[];
}`
- **Called by:** see module reverse index / flow diagrams

### `emptyFactLedger`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:41`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `FactLedger`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `upsertFact`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:45`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ledger`: `FactLedger`
  - `fact`: `BoardFact`
- **Returns:** `FactLedger`
- **Calls:** `ledger.facts.filter()`
- **Called by:** see module reverse index / flow diagrams

### `decisiveUnknowns`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:50`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ledger`: `FactLedger`
- **Returns:** `BoardFact[]`
- **Calls:** `ledger.facts.filter()`
- **Called by:** see module reverse index / flow diagrams

### `knownValue`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:54`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ledger`: `FactLedger`
  - `field`: `string`
- **Returns:** `T | undefined`
- **Calls:** `ledger.facts.find()`
- **Called by:** see module reverse index / flow diagrams

### `findObjectKeywordFact`
- **Kind:** function
- **File:** `frontend/src/app/core/facts/fact-ledger.ts:65`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ledger`: `FactLedger`
  - `objectId`: `string`
  - `englishCanonical`: `string`
- **Returns:** `BoardFact | undefined`
- **Calls:** `String()`, `String(f.value ?? '').toLowerCase()`, `englishCanonical.trim()`, `englishCanonical.trim().toLowerCase()`, `f.canonicalization?.englishCanonical?.toLowerCase()`, `f.field.startsWith()`, `ledger.facts.find()`, `v.includes()`
- **Called by:** see module reverse index / flow diagrams
