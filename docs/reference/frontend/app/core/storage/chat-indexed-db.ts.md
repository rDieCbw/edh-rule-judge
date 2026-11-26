# `frontend/src/app/core/storage/chat-indexed-db.ts`

Generated API reference. Symbols: **28**.

## Reverse call index (same-file)

- `clear` ← `ChatIndexedDb.clearAll`, `InMemoryChatStore.clearAll`
- `contains` ← `ChatIndexedDb.open`
- `createIndex` ← `ChatIndexedDb.open`
- `createObjectStore` ← `ChatIndexedDb.open`
- `delete` ← `ChatIndexedDb.deleteConversation`, `InMemoryChatStore.deleteConversation`
- `filter` ← `InMemoryChatStore.listTurns`
- `get` ← `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.getTurn`, `InMemoryChatStore.getCorpusMeta`, `InMemoryChatStore.getModelMeta`, `InMemoryChatStore.getTurn`
- `getAll` ← `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`
- `idbRequest` ← `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.putTurn`
- `idbTransaction` ← `ChatIndexedDb.clearAll`, `ChatIndexedDb.deleteConversation`
- `index` ← `ChatIndexedDb.listTurns`
- `listTurns` ← `ChatIndexedDb.deleteConversation`
- `localeCompare` ← `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `InMemoryChatStore.listConversations`, `InMemoryChatStore.listTurns`
- `objectStore` ← `ChatIndexedDb.clearAll`, `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.putTurn`
- `open` ← `ChatIndexedDb.clearAll`, `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.open`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.putTurn`
- `put` ← `ChatIndexedDb.putConversation`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.putTurn`
- `reject` ← `ChatIndexedDb.idbRequest`, `ChatIndexedDb.idbTransaction`, `ChatIndexedDb.open`
- `resolve` ← `ChatIndexedDb.idbRequest`, `ChatIndexedDb.idbTransaction`, `ChatIndexedDb.open`
- `set` ← `InMemoryChatStore.putConversation`, `InMemoryChatStore.putCorpusMeta`, `InMemoryChatStore.putModelMeta`, `InMemoryChatStore.putTurn`
- `sort` ← `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `InMemoryChatStore.listConversations`, `InMemoryChatStore.listTurns`
- `transaction` ← `ChatIndexedDb.clearAll`, `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.listConversations`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.putTurn`
- `turnKey` ← `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.putTurn`, `InMemoryChatStore.getTurn`, `InMemoryChatStore.putTurn`
- `values` ← `InMemoryChatStore.listConversations`, `InMemoryChatStore.listTurns`

## Symbols

### `ChatIndexedDb`
- **Kind:** class
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:18`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.listConversations`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:22`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<StoredConversation[]>`
- **Calls:** `b.updatedAt.localeCompare()`, `db.transaction()`, `db.transaction(STORE_CONVERSATIONS, 'readonly').objectStore()`, `db.transaction(STORE_CONVERSATIONS, 'readonly').objectStore(STORE_CONVERSATIONS).getAll()`, `rows.sort()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.putConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:30`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversation`: `StoredConversation`
- **Returns:** `Promise<void>`
- **Calls:** `db
        .transaction()`, `db
        .transaction(STORE_CONVERSATIONS, 'readwrite')
        .objectStore()`, `db
        .transaction(STORE_CONVERSATIONS, 'readwrite')
        .objectStore(STORE_CONVERSATIONS)
        .put()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.deleteConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:40`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `this.idbTransaction()`, `this.listTurns()`, `this.open()`, `turnKey()`, `turnStore.delete()`, `tx.objectStore()`, `tx.objectStore(STORE_CONVERSATIONS).delete()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.getTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:52`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
  - `turnId`: `string`
- **Returns:** `Promise<StoredTurn | null>`
- **Calls:** `db
        .transaction()`, `db
        .transaction(STORE_TURNS, 'readonly')
        .objectStore()`, `db
        .transaction(STORE_TURNS, 'readonly')
        .objectStore(STORE_TURNS)
        .get()`, `this.idbRequest()`, `this.open()`, `turnKey()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.putTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:65`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `turn`: `StoredTurn`
- **Returns:** `Promise<void>`
- **Calls:** `db
        .transaction()`, `db
        .transaction(STORE_TURNS, 'readwrite')
        .objectStore()`, `db
        .transaction(STORE_TURNS, 'readwrite')
        .objectStore(STORE_TURNS)
        .put()`, `this.idbRequest()`, `this.open()`, `turnKey()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.listTurns`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:75`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<StoredTurn[]>`
- **Calls:** `a.createdAt.localeCompare()`, `db
      .transaction()`, `db
      .transaction(STORE_TURNS, 'readonly')
      .objectStore()`, `db
      .transaction(STORE_TURNS, 'readonly')
      .objectStore(STORE_TURNS)
      .index()`, `index.getAll()`, `rows.sort()`, `this.idbRequest()`, `this.open()`
- **Called by:** `ChatIndexedDb.deleteConversation`

### `ChatIndexedDb.getCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:85`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_CORPORA, 'readonly').objectStore()`, `db.transaction(STORE_CORPORA, 'readonly').objectStore(STORE_CORPORA).get()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.putCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:92`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_CORPORA, 'readwrite').objectStore()`, `db.transaction(STORE_CORPORA, 'readwrite').objectStore(STORE_CORPORA).put()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.getModelMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:99`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `Promise<StoredModelMeta | null>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_MODELS, 'readonly').objectStore()`, `db.transaction(STORE_MODELS, 'readonly').objectStore(STORE_MODELS).get()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.putModelMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:106`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredModelMeta`
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `db.transaction(STORE_MODELS, 'readwrite').objectStore()`, `db.transaction(STORE_MODELS, 'readwrite').objectStore(STORE_MODELS).put()`, `this.idbRequest()`, `this.open()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.clearAll`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:113`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `db.transaction()`, `this.idbTransaction()`, `this.open()`, `tx.objectStore()`, `tx.objectStore(STORE_CONVERSATIONS).clear()`, `tx.objectStore(STORE_CORPORA).clear()`, `tx.objectStore(STORE_MODELS).clear()`, `tx.objectStore(STORE_TURNS).clear()`
- **Called by:** see module reverse index / flow diagrams

### `ChatIndexedDb.open`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:126`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<IDBDatabase>`
- **Calls:** `Promise.reject()`, `db.createObjectStore()`, `db.objectStoreNames.contains()`, `indexedDB.open()`, `reject()`, `resolve()`, `turns.createIndex()`
- **Called by:** `ChatIndexedDb.listConversations`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.putTurn`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.putModelMeta`, `ChatIndexedDb.clearAll`, `ChatIndexedDb.open`

### `ChatIndexedDb.idbRequest`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:159`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `request`: `IDBRequest<T>`
- **Returns:** `Promise<T>`
- **Calls:** `reject()`, `resolve()`
- **Called by:** `ChatIndexedDb.listConversations`, `ChatIndexedDb.putConversation`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.putTurn`, `ChatIndexedDb.listTurns`, `ChatIndexedDb.getCorpusMeta`, `ChatIndexedDb.putCorpusMeta`, `ChatIndexedDb.getModelMeta`, `ChatIndexedDb.putModelMeta`

### `ChatIndexedDb.idbTransaction`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:167`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `tx`: `IDBTransaction`
- **Returns:** `Promise<void>`
- **Calls:** `reject()`, `resolve()`
- **Called by:** `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.clearAll`

### `turnKey`
- **Kind:** function
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:178`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
  - `turnId`: `string`
- **Returns:** `string`
- **Calls:** *(none in body)*
- **Called by:** `ChatIndexedDb.deleteConversation`, `ChatIndexedDb.getTurn`, `ChatIndexedDb.putTurn`, `InMemoryChatStore.getTurn`, `InMemoryChatStore.putTurn`

### `InMemoryChatStore`
- **Kind:** class
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:183`
- **Export:** yes
- **Visibility:** public
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.listConversations`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:189`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<StoredConversation[]>`
- **Calls:** `[...this.conversations.values()].sort()`, `b.updatedAt.localeCompare()`, `this.conversations.values()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.putConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:195`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversation`: `StoredConversation`
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.deleteConversation`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:199`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.delete()`, `this.turns.delete()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.getTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:208`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
  - `turnId`: `string`
- **Returns:** `Promise<StoredTurn | null>`
- **Calls:** `this.turns.get()`, `turnKey()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.putTurn`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:215`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `turn`: `StoredTurn`
- **Returns:** `Promise<void>`
- **Calls:** `this.turns.set()`, `turnKey()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.listTurns`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:219`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `conversationId`: `string`
- **Returns:** `Promise<StoredTurn[]>`
- **Calls:** `[...this.turns.values()]
      .filter((t) => t.conversationId === conversationId)
      .sort()`, `[...this.turns.values()]
      .filter()`, `a.createdAt.localeCompare()`, `this.turns.values()`
- **Called by:** `ChatIndexedDb.deleteConversation`

### `InMemoryChatStore.getCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:225`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `corpusId`: `string`
- **Returns:** `Promise<StoredCorpusMeta | null>`
- **Calls:** `this.corpora.get()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.putCorpusMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:229`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredCorpusMeta`
- **Returns:** `Promise<void>`
- **Calls:** `this.corpora.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.getModelMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:233`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `modelId`: `string`
- **Returns:** `Promise<StoredModelMeta | null>`
- **Calls:** `this.models.get()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.putModelMeta`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:237`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `meta`: `StoredModelMeta`
- **Returns:** `Promise<void>`
- **Calls:** `this.models.set()`
- **Called by:** see module reverse index / flow diagrams

### `InMemoryChatStore.clearAll`
- **Kind:** method
- **File:** `frontend/src/app/core/storage/chat-indexed-db.ts:241`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.clear()`, `this.corpora.clear()`, `this.models.clear()`, `this.turns.clear()`
- **Called by:** see module reverse index / flow diagrams
