# `frontend/src/app/core/storage/contracts.ts`

Generated API reference. Symbols: **26**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `StoredConversation`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:11`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  title: string;
  createdAt: string;
  updatedAt: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `StoredTurn`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:18`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  conversationId: string;
  turnId: string;
  createdAt: string;
  userMessage: string;
  assistantMessage: string;
  intent: Domain;
  toolTrace: {
    name: string;
    args: Record<string, unknown>;
    ok: boolean;
    result?: unknown;
  }[];
  passageIds: string[];
  /** Structured citations from LLM extraction (no regex). */
  citations?: string[];
  /** Catalog honesty for the turn (guaranteed | best_effort | insufficient). */
  coverageRegime?: CoverageRegime;
  /** Why coverage is insufficient, when applicable. */
  insufficientReason?: InsufficientReason;
  /** Soft catalog honesty cause when best_effort. */
  coverageCause?: CoverageCause;
  /** Classify question class for the turn. */
  questionKind?: QuestionKind;
  /** Optional Flow Trace for UI inspection / export. */
  trace?: TurnTrace;
  /** Mechanical resolution vs explanation quality (optional). */
  processingResult?: ProcessingResult;
}`
- **Called by:** see module reverse index / flow diagrams

### `StoredCorpusMeta`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:48`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  corpusId: string;
  version: string | null;
  modelId: string | null;
  chunkCount: number;
  updatedAt: string | null;
}`
- **Called by:** see module reverse index / flow diagrams

### `StoredRagChunk`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:56`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  corpusId: string;
  ruleRef: string;
  text: string;
  sectionId: string;
  parentId: string | null;
  crossReferences: string[];
  corpusVersion: string;
  modelId: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `StoredRagVector`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:68`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  corpusId: string;
  embedding: number[];
}`
- **Called by:** see module reverse index / flow diagrams

### `StoredModelMeta`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/storage/contracts.ts:74`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  modelId: string;
  kind: ModelKind;
  version: string;
  bytes: number;
  installedAt: string;
  storageBackend: 'cache' | 'opfs';
}`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/storage/contracts.ts:83`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.listConversations`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:84`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<StoredConversation[]>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.putConversation`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:85`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversation`: `StoredConversation`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.deleteConversation`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:86`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.getTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:87`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
  - `turnId`: `string`
- **Returns:** `Promise<StoredTurn | null>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.putTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:88`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `turn`: `StoredTurn`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.listTurns`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:89`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<StoredTurn[]>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.getCorpusMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:90`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.putCorpusMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:91`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.getModelMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:92`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `Promise<StoredModelMeta | null>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.putModelMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:93`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredModelMeta`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IndexedDbPort.clearAll`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:94`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort`
- **Kind:** interface
- **File:** `frontend/src/app/core/storage/contracts.ts:98`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.getCorpusMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:99`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.putCorpusMeta`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:100`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.putChunks`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:101`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `chunks`: `StoredRagChunk[]`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.listChunks`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:102`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagChunk[]>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.putVectors`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:103`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `vectors`: `StoredRagVector[]`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.listVectors`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:104`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredRagVector[]>`
- **Called by:** see module reverse index / flow diagrams

### `RagStorePort.clearCorpus`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/storage/contracts.ts:105`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams
