# 04 — Communication contracts

Contracts are TypeScript/JSON-schema oriented on the client and Pydantic on the server. Names below are logical; implementation may use equivalent interfaces.

## UI ↔ Agent Orchestrator

```ts
type SubmitTurnRequest = {
  conversationId: string;
  message: string;
  /** Local-only options; never forwarded to the gateway */
  options?: {
    maxToolRounds?: number;
    temperature?: number;
  };
};

type TurnEvent =
  | { type: "status"; phase: "classifying" | "retrieving" | "tooling" | "generating" }
  | { type: "token"; text: string }
  | { type: "tool_start"; name: string; args: Record<string, unknown> }
  | { type: "tool_end"; name: string; ok: boolean }
  | { type: "done"; turnId: string }
  | { type: "error"; code: string; message: string };

interface AgentOrchestratorPort {
  submitTurn(req: SubmitTurnRequest): AsyncIterable<TurnEvent>;
  cancelTurn(conversationId: string): Promise<void>;
}
```

**Rules:** the UI never posts `message` to FastAPI. Orchestrator keeps transcript in memory/IndexedDB.

---

## Intent Router ↔ Orchestrator

```ts
type Domain =
  | "rules"
  | "deckbuilding"
  | "synergy"
  | "combo"
  | "clarify"
  | "out_of_scope";

type IntentResult = {
  domain: Domain;
  confidence: number;
  /** Tool names allowed for this turn */
  toolAllowlist: string[];
  /** RAG corpus id; null if retrieval skipped */
  corpusId: "comprehensive_rules" | null;
};

interface IntentRouterPort {
  classify(input: { message: string; recentLocalHints?: string[] }): Promise<IntentResult>;
}
```

Initial product always resolves chat questions toward `rules` (or `clarify` / `out_of_scope`). New domains register allowlists without changing this shape.

---

## Orchestrator ↔ Local RAG Engine

```ts
type RagQuery = {
  corpusId: "comprehensive_rules";
  text: string;
  topK: number;
  rerank?: boolean;
};

type RagPassage = {
  id: string;
  ruleRef?: string;
  text: string;
  score: number;
};

interface LocalRagEnginePort {
  retrieve(query: RagQuery): Promise<RagPassage[]>;
  indexStatus(corpusId: string): Promise<{ ready: boolean; version: string | null }>;
}
```

---

## Orchestrator ↔ Local AI Runtime

```ts
type ChatMessage = { role: "system" | "user" | "assistant" | "tool"; content: string; name?: string };

type GenerateRequest = {
  messages: ChatMessage[];
  tools?: ToolDescriptor[];
  stream: boolean;
};

type GenerateEvent =
  | { type: "token"; text: string }
  | { type: "tool_call"; id: string; name: string; argsJson: string }
  | { type: "done" };

interface LocalAiRuntimePort {
  isReady(): boolean;
  generate(req: GenerateRequest): AsyncIterable<GenerateEvent>;
}
```

All `messages` stay in-process in the browser.

---

## Tool Registry

```ts
type ToolDescriptor = {
  name: string;
  description: string;
  domains: Domain[];
  inputSchema: object; // JSON Schema
  outputSchema?: object;
};

interface ToolRegistryPort {
  list(filter?: { domain?: Domain }): ToolDescriptor[];
  get(name: string): ToolDescriptor | undefined;
  syncFromMcp(remoteTools: ToolDescriptor[]): void;
}
```

Initial tool names (mirror existing REST; exact MCP names locked at implementation stage):

| Tool (logical) | Backed by REST |
|----------------|----------------|
| `cards_search` | `GET /api/cards/search` |
| `cards_named` | `GET /api/cards/named` |
| `cards_autocomplete` | `GET /api/cards/autocomplete` |
| `cards_by_id` | `GET /api/cards/{card_id}` |
| `cards_collection` | `POST /api/cards/collection` |
| `rulings_by_card` | `GET /api/rulings/cards/{card_id}` |
| `symbols_parse_mana` | `GET /api/symbols/parse-mana` |
| `catalog_get` | `GET /api/catalogs/{name}` |
| `spellbook_variants_list` | `GET /api/spellbook/variants` |
| `spellbook_variant_get` | `GET /api/spellbook/variants/{id}` |
| `spellbook_find_my_combos` | `POST /api/spellbook/find-my-combos` |
| … | remaining existing spellbook/cards/features/templates/properties/aliases routes |

No new REST endpoints are required for the first MCP surface; tools wrap existing handlers.

---

## MCP Client ↔ MCP Server

**Transport:** HTTP + SSE, served under the FastAPI app, reached from the browser via the existing `/api` proxy (same origin in Docker Compose dev).

**Logical operations:**

| Operation | Direction | Notes |
|-----------|-----------|--------|
| `initialize` | Client → Server | Protocol handshake |
| `tools/list` | Client → Server | Populate Tool Registry |
| `tools/call` | Client → Server | Args = tool input schema only |
| progress/logging | Server → Client (SSE) | Optional; no prompt content |

**`tools/call` request shape (conceptual):**

```json
{
  "name": "cards_named",
  "arguments": { "exact": "Path to Exile" }
}
```

**`tools/call` result:** JSON body aligned with existing Pydantic response models (Card, RulingList, PaginatedVariantList, etc.).

**Privacy rule:** MCP Server implementations must not accept or log free-text “prompt” fields. Only schema-validated tool arguments.

---

## Gateway ↔ external APIs

Unchanged from current clients:

| Client | Base URL | Contract |
|--------|----------|----------|
| Scryfall | `https://api.scryfall.com` | Upstream JSON → Pydantic (`Card`, `RulingList`, …) |
| Spellbook | `https://backend.commanderspellbook.com` | Upstream JSON → Spellbook schemas (camelCase in, snake_case out) |

Errors: network → HTTP 502; upstream 4xx → propagated with normalized detail.

---

## Orchestrator ↔ IndexedDB (turn persistence)

```ts
type StoredTurn = {
  conversationId: string;
  turnId: string;
  createdAt: string;
  userMessage: string;
  assistantMessage: string;
  intent: Domain;
  toolTrace: { name: string; args: Record<string, unknown>; ok: boolean }[];
  /** Passage ids only; full text optional for offline replay */
  passageIds: string[];
};
```

This store is **never synced** to the backend.
