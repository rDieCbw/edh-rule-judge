# `frontend/src/app/core/chat/conversation.service.ts`

Generated API reference. Symbols: **10**.

## Reverse call index (same-file)

- `activeId` ← `ConversationService.deleteConversation`, `ConversationService.ensureActive`, `ConversationService.reloadTurns`
- `conversations` ← `ConversationService.ensureActive`
- `createConversation` ← `ConversationService.ensureActive`
- `deleteConversation` ← `ConversationService.deleteConversation`
- `find` ← `ConversationService.ensureActive`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`
- `listConversations` ← `ConversationService.ensureActive`, `ConversationService.refreshConversations`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`
- `listTurns` ← `ConversationService.reloadTurns`, `ConversationService.renameFromFirstMessage`, `ConversationService.selectConversation`
- `putConversation` ← `ConversationService.createConversation`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`
- `randomUUID` ← `ConversationService.createConversation`
- `refreshConversations` ← `ConversationService.createConversation`, `ConversationService.deleteConversation`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`
- `replace` ← `truncateTitle`
- `set` ← `ConversationService.createConversation`, `ConversationService.deleteConversation`, `ConversationService.refreshConversations`, `ConversationService.reloadTurns`, `ConversationService.selectConversation`
- `slice` ← `truncateTitle`
- `toISOString` ← `ConversationService.createConversation`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`
- `trim` ← `truncateTitle`
- `trimEnd` ← `truncateTitle`
- `truncateTitle` ← `ConversationService.renameFromFirstMessage`

## Symbols

### `ConversationService`
- **Kind:** class
- **File:** `frontend/src/app/core/chat/conversation.service.ts:7`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable({ providedIn: 'root' })`
- **Called by:** see module reverse index / flow diagrams

### `ConversationService.refreshConversations`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:15`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.set()`, `this.db.listConversations()`
- **Called by:** `ConversationService.createConversation`, `ConversationService.renameFromFirstMessage`, `ConversationService.touchConversation`, `ConversationService.deleteConversation`

### `ConversationService.createConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:19`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `title`: `string` — (optional) default='New chat'
- **Returns:** `Promise<StoredConversation>`
- **Calls:** `crypto.randomUUID()`, `new Date().toISOString()`, `this.activeId.set()`, `this.db.putConversation()`, `this.refreshConversations()`, `this.turns.set()`
- **Called by:** `ConversationService.ensureActive`

### `ConversationService.selectConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:34`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.activeId.set()`, `this.db.listTurns()`, `this.turns.set()`
- **Called by:** see module reverse index / flow diagrams

### `ConversationService.ensureActive`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:39`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<StoredConversation>`
- **Calls:** `listed.find()`, `this.activeId()`, `this.conversations()`, `this.conversations().find()`, `this.createConversation()`, `this.db.listConversations()`
- **Called by:** see module reverse index / flow diagrams

### `ConversationService.renameFromFirstMessage`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:55`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
  - `message`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `listed.find()`, `new Date().toISOString()`, `this.db.listConversations()`, `this.db.listTurns()`, `this.db.putConversation()`, `this.refreshConversations()`, `truncateTitle()`
- **Called by:** see module reverse index / flow diagrams

### `ConversationService.touchConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:78`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `listed.find()`, `new Date().toISOString()`, `this.db.listConversations()`, `this.db.putConversation()`, `this.refreshConversations()`
- **Called by:** see module reverse index / flow diagrams

### `ConversationService.deleteConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:91`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.activeId()`, `this.activeId.set()`, `this.db.deleteConversation()`, `this.refreshConversations()`, `this.turns.set()`
- **Called by:** `ConversationService.deleteConversation`

### `ConversationService.reloadTurns`
- **Kind:** method
- **File:** `frontend/src/app/core/chat/conversation.service.ts:100`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<StoredTurn[]>`
- **Calls:** `this.activeId()`, `this.db.listTurns()`, `this.turns.set()`
- **Called by:** see module reverse index / flow diagrams

### `truncateTitle`
- **Kind:** function
- **File:** `frontend/src/app/core/chat/conversation.service.ts:109`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `message`: `string`
  - `max`: `number` — (optional) default=TITLE_MAX
- **Returns:** `string`
- **Calls:** `cleaned.slice()`, `cleaned.slice(0, max - 1).trimEnd()`, `message.replace()`, `message.replace(/\s+/g, ' ').trim()`
- **Called by:** `ConversationService.renameFromFirstMessage`
