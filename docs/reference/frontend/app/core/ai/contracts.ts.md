# `frontend/src/app/core/ai/contracts.ts`

Generated API reference. Symbols: **23**.

## Reverse call index (same-file)

*(no intra-file calls recorded)*

## Symbols

### `SubmitTurnRequest`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:6`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  conversationId: string;
  message: string;
  options?: {
    maxToolRounds?: number;
    temperature?: number;
  };
}`
- **Called by:** see module reverse index / flow diagrams

### `TurnEvent`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:15`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { type: 'status'; phase: 'classifying' | 'retrieving' | 'tooling' | 'generating' }
  | { type: 'token'; text: string }
  | { type: 'tool_start'; name: string; args: Record<string, unknown> }
  | { type: 'tool_end'; name: string; ok: boolean; result?: unknown }
  | { type: 'trace'; span: TraceSpan }
  | { type: 'trace_done'; trace: TurnTrace }
  | { type: 'done'; turnId: string; cancelled?: boolean }
  | { type: 'error'; code: string; message: string }`
- **Called by:** see module reverse index / flow diagrams

### `DetectedLanguage`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:25`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  /** ISO 639-1 code, or `und` when unknown. */
  code: string;
  displayName: string;
  confidence: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `QuestionKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:33`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'rule_interpretation' | 'state_resolution'`
- **Called by:** see module reverse index / flow diagrams

### `IntentResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:35`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  domain: Domain;
  confidence: number;
  corpusId: CorpusId | null;
  language: DetectedLanguage;
  /** User-driven: rule text vs board-state resolution. */
  questionKind: QuestionKind;
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
  /** True when JSON parse failed and safe defaults were applied. */
  usedFallback?: boolean;
  rawJsonPreview?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GenerateResponseFormat`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:50`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  type: 'json_object';
  schema?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GenerateRequest`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:55`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  messages: ChatMessage[];
  tools?: ToolDescriptor[];
  stream: boolean;
  responseFormat?: GenerateResponseFormat;
  temperature?: number;
  maxTokens?: number;
}`
- **Called by:** see module reverse index / flow diagrams

### `GenerateEvent`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:64`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { type: 'token'; text: string }
  | { type: 'tool_call'; id: string; name: string; argsJson: string }
  | { type: 'done'; finishReason?: string | null }`
- **Called by:** see module reverse index / flow diagrams

### `ModelKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:69`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'chat' | 'embedding' | 'rerank'`
- **Called by:** see module reverse index / flow diagrams

### `ModelCatalogEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:71`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  modelId: string;
  kind: ModelKind;
  displayName: string;
  approxBytes: number;
  /** When false, WebLLM must not receive ChatCompletionRequest.tools. */
  supportsTools?: boolean;
}`
- **Called by:** see module reverse index / flow diagrams

### `ModelInstallStatus`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:80`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  modelId: string;
  ready: boolean;
  progress: number;
  error?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:87`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorPort.submitTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:88`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorPort.cancelTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:89`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IntentRouterPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:92`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `IntentRouterPort.classify`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:93`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `input`: `{
    message: string;
    availableTools: string[];
    availableCorpora: CorpusId[];
    recentLocalHints?: string[];
  }`
- **Returns:** `Promise<IntentResult>`
- **Called by:** see module reverse index / flow diagrams

### `LocalAiRuntimePort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:101`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `LocalAiRuntimePort.isReady`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:102`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Called by:** see module reverse index / flow diagrams

### `LocalAiRuntimePort.generate`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:103`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `GenerateRequest`
- **Returns:** `AsyncIterable<GenerateEvent>`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:106`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.listCatalog`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:107`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ModelCatalogEntry[]`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.getStatus`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:108`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `ModelInstallStatus`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.ensureReady`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:109`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelIds`: `string[]`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams
