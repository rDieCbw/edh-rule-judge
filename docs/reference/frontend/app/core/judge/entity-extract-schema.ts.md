# `frontend/src/app/core/judge/entity-extract-schema.ts`

Generated API reference. Symbols: **14**.

## Reverse call index (same-file)

- `add` ← `planResearchCalls`, `uniqueTerms`
- `asStringArray` ← `parseEntityExtractResult`
- `Boolean` ← `parseEntityExtractResult`
- `endsWith` ← `extractJsonObject`
- `extractJsonObject` ← `parseEntityExtractResult`
- `filter` ← `asStringArray`, `planResearchCalls`
- `has` ← `cardLookupTerm`, `isCardLookupTool`, `parseEntityExtractResult`, `planResearchCalls`, `uniqueTerms`
- `indexOf` ← `extractJsonObject`
- `isArray` ← `asStringArray`, `isRecord`, `parseEntityExtractResult`
- `isRecord` ← `parseEntityExtractResult`
- `lastIndexOf` ← `extractJsonObject`
- `map` ← `asStringArray`
- `normalizeLanguageCode` ← `planResearchCalls`
- `normalizeTerm` ← `planResearchCalls`, `uniqueTerms`
- `parse` ← `parseEntityExtractResult`
- `planResearchCalls` ← `ensureResearchCalls`
- `push` ← `parseEntityExtractResult`, `planResearchCalls`, `uniqueTerms`
- `slice` ← `extractJsonObject`
- `startsWith` ← `extractJsonObject`
- `stringify` ← `entityExtractJsonSchema`
- `toLowerCase` ← `normalizeTerm`
- `trim` ← `asStringArray`, `cardLookupTerm`, `extractJsonObject`, `normalizeTerm`, `parseEntityExtractResult`, `uniqueTerms`
- `uniqueTerms` ← `planResearchCalls`

## Symbols

### `ResearchToolCall`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:4`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  name: string;
  args: Record<string, unknown>;
}`
- **Called by:** see module reverse index / flow diagrams

### `EntityExtractPayload`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:9`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  cardNames: string[];
  keywordPhrases: string[];
  abilityPhrases: string[];
  needsClarify: boolean;
  questions: string[];
  researchCalls: ResearchToolCall[];
}`
- **Called by:** see module reverse index / flow diagrams

### `entityExtractJsonSchema`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:25`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `availableTools`: `string[]`
- **Returns:** `string`
- **Calls:** `JSON.stringify()`
- **Called by:** see module reverse index / flow diagrams

### `parseEntityExtractResult`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:62`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
  - `inventoryTools`: `Set<string>`
- **Returns:** `EntityExtractPayload`
- **Calls:** `Array.isArray()`, `Boolean()`, `JSON.parse()`, `asStringArray()`, `extractJsonObject()`, `inventoryTools.has()`, `isRecord()`, `item['name'].trim()`, `researchCalls.push()`
- **Called by:** see module reverse index / flow diagrams

### `emptyEntityExtract`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:105`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `EntityExtractPayload`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `normalizeTerm`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:116`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `term`: `string`
- **Returns:** `string`
- **Calls:** `term.trim()`, `term.trim().toLowerCase()`
- **Called by:** `uniqueTerms`, `planResearchCalls`

### `uniqueTerms`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:120`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `terms`: `string[]`
- **Returns:** `string[]`
- **Calls:** `normalizeTerm()`, `out.push()`, `seen.add()`, `seen.has()`, `term.trim()`
- **Called by:** `planResearchCalls`

### `cardLookupTerm`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:138`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `call`: `ResearchToolCall`
- **Returns:** `string | null`
- **Calls:** `CARD_LOOKUP_TOOLS.has()`, `value.trim()`
- **Called by:** see module reverse index / flow diagrams

### `planResearchCalls`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:156`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `EntityExtractPayload`
  - `input`: `{ languageCode: string; availableTools: ReadonlySet<string> }`
- **Returns:** `EntityExtractPayload`
- **Calls:** `CARD_LOOKUP_TOOLS.has()`, `glossaryCalls.push()`, `input.availableTools.has()`, `merged.push()`, `normalizeLanguageCode()`, `normalizeTerm()`, `payload.researchCalls.filter()`, `seenGlossary.add()`, `seenGlossary.has()`, `uniqueTerms()`
- **Called by:** `ensureResearchCalls`

### `ensureResearchCalls`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:204`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `payload`: `EntityExtractPayload`
  - `input`: `{ languageCode: string; availableTools: ReadonlySet<string> }`
- **Returns:** `EntityExtractPayload`
- **Calls:** `planResearchCalls()`
- **Called by:** see module reverse index / flow diagrams

### `isCardLookupTool`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:211`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `string`
- **Returns:** `boolean`
- **Calls:** `CARD_LOOKUP_TOOLS.has()`
- **Called by:** see module reverse index / flow diagrams

### `extractJsonObject`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:217`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `raw`: `string`
- **Returns:** `string`
- **Calls:** `raw.trim()`, `trimmed.endsWith()`, `trimmed.indexOf()`, `trimmed.lastIndexOf()`, `trimmed.slice()`, `trimmed.startsWith()`
- **Called by:** `parseEntityExtractResult`

### `asStringArray`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:233`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `string[]`
- **Calls:** `Array.isArray()`, `item.trim()`, `value
    .filter((item): item is string => typeof item === 'string')
    .map((item) => item.trim())
    .filter()`, `value
    .filter((item): item is string => typeof item === 'string')
    .map()`, `value
    .filter()`
- **Called by:** `parseEntityExtractResult`

### `isRecord`
- **Kind:** function
- **File:** `frontend/src/app/core/judge/entity-extract-schema.ts:243`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `unknown`
- **Returns:** `value is Record<string, unknown>`
- **Calls:** `Array.isArray()`
- **Called by:** `parseEntityExtractResult`
