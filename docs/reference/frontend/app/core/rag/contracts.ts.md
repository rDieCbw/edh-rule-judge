# `frontend/src/app/core/rag/contracts.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `RagQuery`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/contracts.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  corpusId: CorpusId;
  text: string;
  topK: number;
  rerank?: boolean;
  /** Exact rule refs from LLM classify — used for lexical boost (no regex extraction). */
  ruleIds?: string[];
}`
- **Called by:** see module reverse index / flow diagrams

### `RagPassage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/contracts.ts:12`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  ruleRef?: string;
  text: string;
  score: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `RagIndexStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/contracts.ts:19`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  ready: boolean;
  version: string | null;
  modelId?: string | null;
  chunkCount?: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `EnsureIndexOptions`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/contracts.ts:26`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  force?: boolean;
  onProgress?: (progress: number) => void;
}`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEnginePort`
- **Kind:** interface
- **File:** `frontend/src/app/core/rag/contracts.ts:31`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEnginePort.retrieve`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/rag/contracts.ts:32`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `query`: `RagQuery`
- **Returns:** `Promise<RagPassage[]>`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEnginePort.indexStatus`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/rag/contracts.ts:33`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `CorpusId`
- **Returns:** `Promise<RagIndexStatus>`
- **Called by:** see module reverse index / flow diagrams

### `LocalRagEnginePort.ensureIndex`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/rag/contracts.ts:34`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `opts`: `EnsureIndexOptions` — (optional)
- **Returns:** `Promise<RagIndexStatus>`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEnginePort`
- **Kind:** interface
- **File:** `frontend/src/app/core/rag/contracts.ts:37`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEnginePort.isReady`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/rag/contracts.ts:38`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Called by:** see module reverse index / flow diagrams

### `EmbeddingEnginePort.embed`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/rag/contracts.ts:39`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `texts`: `string[]`
- **Returns:** `Promise<number[][]>`
- **Called by:** see module reverse index / flow diagrams
