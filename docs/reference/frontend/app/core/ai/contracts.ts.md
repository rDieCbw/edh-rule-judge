# `frontend/src/app/core/ai/contracts.ts`

Generated API reference. Symbols: **22**.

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

### `IntentResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:32`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  domain: Domain;
  confidence: number;
  toolAllowlist: string[];
  corpusId: CorpusId | null;
  language: DetectedLanguage;
  needsClarify: boolean;
  questions: string[];
  assumptions: string[];
  ruleIds: string[];
  includeSpellbook: boolean;
  /** True when JSON parse failed and safe defaults were applied. */
  usedFallback?: boolean;
  rawJsonPreview?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GenerateResponseFormat`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:48`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  type: 'json_object';
  schema?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `GenerateRequest`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:53`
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
- **File:** `frontend/src/app/core/ai/contracts.ts:62`
- **Export:** yes
- **Visibility:** public
- **Returns:** `| { type: 'token'; text: string }
  | { type: 'tool_call'; id: string; name: string; argsJson: string }
  | { type: 'done' }`
- **Called by:** see module reverse index / flow diagrams

### `ModelKind`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:67`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'chat' | 'embedding' | 'rerank'`
- **Called by:** see module reverse index / flow diagrams

### `ModelCatalogEntry`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/ai/contracts.ts:69`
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
- **File:** `frontend/src/app/core/ai/contracts.ts:78`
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
- **File:** `frontend/src/app/core/ai/contracts.ts:85`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorPort.submitTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:86`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `SubmitTurnRequest`
- **Returns:** `AsyncIterable<TurnEvent>`
- **Called by:** see module reverse index / flow diagrams

### `AgentOrchestratorPort.cancelTurn`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:87`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams

### `IntentRouterPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:90`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `IntentRouterPort.classify`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:91`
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
- **File:** `frontend/src/app/core/ai/contracts.ts:99`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `LocalAiRuntimePort.isReady`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:100`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Called by:** see module reverse index / flow diagrams

### `LocalAiRuntimePort.generate`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:101`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `req`: `GenerateRequest`
- **Returns:** `AsyncIterable<GenerateEvent>`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort`
- **Kind:** interface
- **File:** `frontend/src/app/core/ai/contracts.ts:104`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.listCatalog`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:105`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `ModelCatalogEntry[]`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.getStatus`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:106`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `ModelInstallStatus`
- **Called by:** see module reverse index / flow diagrams

### `ModelManagerPort.ensureReady`
- **Kind:** method-signature
- **File:** `frontend/src/app/core/ai/contracts.ts:107`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelIds`: `string[]`
- **Returns:** `Promise<void>`
- **Called by:** see module reverse index / flow diagrams
