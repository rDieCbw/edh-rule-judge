# `frontend/src/app/features/chat/chat.page.ts`

Generated API reference. Symbols: **11**.

## Reverse call index (same-file)

- `activeId` ← `ChatPage.applyEvent`, `ChatPage.onStop`
- `applyEvent` ← `ChatPage.onSend`
- `asking` ← `ChatPage.onSend`
- `cancelTurn` ← `ChatPage.onStop`
- `cardsFromToolResult` ← `ChatPage.applyEvent`, `ChatPage.selectConversation`
- `citationsFromTrace` ← `ChatPage.selectConversation`
- `closeMobile` ← `ChatPage.onNewChat`, `ChatPage.selectConversation`
- `composer` ← `ChatPage.onNewChat`, `ChatPage.onSuggestion`
- `conversations` ← `ChatPage.ngOnInit`
- `createConversation` ← `ChatPage.onNewChat`
- `ensureActive` ← `ChatPage.onSend`
- `findIndex` ← `ChatPage.applyEvent`
- `flatMap` ← `ChatPage.selectConversation`
- `focus` ← `ChatPage.onNewChat`, `ChatPage.onSuggestion`
- `isArray` ← `ChatPage.applyEvent`, `citationsFromTrace`
- `isReady` ← `ChatPage.appReady`, `ChatPage.onSend`
- `map` ← `ChatPage.patchAssistant`, `ChatPage.selectConversation`
- `onToken` ← `ChatPage.applyEvent`
- `patch` ← `ChatPage.patchAssistant`
- `patchAssistant` ← `ChatPage.applyEvent`, `ChatPage.onSend`
- `phase` ← `ChatPage.onSend`
- `push` ← `ChatPage.applyEvent`, `ChatPage.selectConversation`
- `queueMicrotask` ← `ChatPage.onNewChat`, `ChatPage.onSuggestion`
- `randomUUID` ← `ChatPage.onSend`
- `refreshConversations` ← `ChatPage.ngOnInit`
- `renameFromFirstMessage` ← `ChatPage.onSend`
- `requestScroll` ← `ChatPage.applyEvent`, `ChatPage.onSend`, `ChatPage.selectConversation`
- `selectConversation` ← `ChatPage.ngOnInit`, `ChatPage.selectConversation`
- `set` ← `ChatPage.applyEvent`, `ChatPage.onNewChat`, `ChatPage.onSend`, `ChatPage.onSuggestion`, `ChatPage.selectConversation`
- `shell` ← `ChatPage.onNewChat`, `ChatPage.selectConversation`
- `submitTurn` ← `ChatPage.onSend`
- `thread` ← `ChatPage.applyEvent`, `ChatPage.onSend`, `ChatPage.selectConversation`
- `touchConversation` ← `ChatPage.onSend`
- `turns` ← `ChatPage.selectConversation`
- `update` ← `ChatPage.onSend`, `ChatPage.patchAssistant`

## Symbols

### `ChatPage`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/chat.page.ts:30`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-chat-page',
  imports: [
    AppShellComponent,
    ChatComposerComponent,
    ChatSidebarComponent,
    ChatThreadComponent,
    SystemStatusBannerComponent,
  ],
  host: {
    class: 'block h-full',
  },
  templateUrl: './chat.page.html',
})`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.appReady`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:60`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Calls:** `this.bootstrap.isReady()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.ngOnInit`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:64`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.conversations()`, `this.conversations.refreshConversations()`, `this.selectConversation()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.onNewChat`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:72`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `queueMicrotask()`, `this.composer()`, `this.composer()?.focus()`, `this.conversations.createConversation()`, `this.draft.set()`, `this.error.set()`, `this.phase.set()`, `this.shell()`, `this.shell()?.closeMobile()`, `this.timeline.set()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.selectConversation`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:82`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `id`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `cards.push()`, `cardsFromToolResult()`, `citationsFromTrace()`, `this.conversations.selectConversation()`, `this.conversations.turns()`, `this.conversations.turns().flatMap()`, `this.error.set()`, `this.phase.set()`, `this.shell()`, `this.shell()?.closeMobile()`, `this.thread()`, `this.thread()?.requestScroll()`, `this.timeline.set()`, `turn.toolTrace.map()`
- **Called by:** `ChatPage.ngOnInit`, `ChatPage.selectConversation`

### `ChatPage.onSuggestion`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:119`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `text`: `string`
- **Returns:** `void`
- **Calls:** `queueMicrotask()`, `this.composer()`, `this.composer()?.focus()`, `this.draft.set()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.onSend`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:124`
- **Export:** no
- **Visibility:** protected
- **Parameters:**
  - `message`: `string`
- **Returns:** `Promise<void>`
- **Calls:** `crypto.randomUUID()`, `this.applyEvent()`, `this.asking()`, `this.asking.set()`, `this.bootstrap.isReady()`, `this.conversations.ensureActive()`, `this.conversations.renameFromFirstMessage()`, `this.conversations.touchConversation()`, `this.draft.set()`, `this.error.set()`, `this.orchestrator.submitTurn()`, `this.patchAssistant()`, `this.phase()`, `this.phase.set()`, `this.thread()`, `this.thread()?.requestScroll()`, `this.timeline.update()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.onStop`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:202`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.conversations.activeId()`, `this.orchestrator.cancelTurn()`
- **Called by:** see module reverse index / flow diagrams

### `ChatPage.applyEvent`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:210`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `event`: `TurnEvent`
  - `assistantId`: `string`
  - `liveSpans`: `TraceSpan[]`
  - `onToken`: `(text: string) => void`
- **Returns:** `void`
- **Calls:** `Array.isArray()`, `cardsFromToolResult()`, `liveSpans.findIndex()`, `liveSpans.push()`, `onToken()`, `this.conversations.activeId()`, `this.error.set()`, `this.patchAssistant()`, `this.phase.set()`, `this.thread()`, `this.thread()?.requestScroll()`
- **Called by:** `ChatPage.onSend`

### `ChatPage.patchAssistant`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/chat.page.ts:294`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `id`: `string`
  - `patch`: `(msg: TimelineAssistantMessage) => TimelineAssistantMessage`
- **Returns:** `void`
- **Calls:** `items.map()`, `patch()`, `this.timeline.update()`
- **Called by:** `ChatPage.onSend`, `ChatPage.applyEvent`

### `citationsFromTrace`
- **Kind:** function
- **File:** `frontend/src/app/features/chat/chat.page.ts:306`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `trace`: `TurnTrace | null | undefined`
- **Returns:** `string[]`
- **Calls:** `Array.isArray()`
- **Called by:** `ChatPage.selectConversation`
