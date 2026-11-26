# `frontend/src/app/features/settings/settings.page.ts`

Generated API reference. Symbols: **13**.

## Reverse call index (same-file)

- `currentProgress` ← `SettingsPage.bootstrapProgressPercent`
- `disposeAll` ← `SettingsPage.unload`
- `ensureIndex` ← `SettingsPage.forceReindex`
- `indexProgress` ← `SettingsPage.ragProgressPercent`
- `indexStatus` ← `SettingsPage.refreshRagStatus`
- `lastIndexError` ← `SettingsPage.ragError`
- `list` ← `SettingsPage.ngOnInit`, `SettingsPage.retrySetup`
- `loadDefaultEmbeddingModel` ← `SettingsPage.forceReindex`
- `phase` ← `SettingsPage.bootstrapLabel`, `SettingsPage.bootstrapSeverity`
- `refreshRagStatus` ← `SettingsPage.forceReindex`, `SettingsPage.ngOnInit`, `SettingsPage.retrySetup`
- `refreshWebGpu` ← `SettingsPage.ngOnInit`
- `retry` ← `SettingsPage.retrySetup`
- `round` ← `SettingsPage.bootstrapProgressPercent`, `SettingsPage.ragProgressPercent`
- `set` ← `SettingsPage.forceReindex`, `SettingsPage.ngOnInit`, `SettingsPage.refreshRagStatus`, `SettingsPage.retrySetup`
- `webGpuOk` ← `SettingsPage.webGpuLabel`, `SettingsPage.webGpuSeverity`

## Symbols

### `SettingsPage`
- **Kind:** class
- **File:** `frontend/src/app/features/settings/settings.page.ts:24`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Component({
  selector: 'app-settings-page',
  imports: [AsyncPipe, Button, Card, ProgressBar, RouterLink, Tag],
  templateUrl: './settings.page.html',
})`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.ngOnInit`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:53`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.mcpToolCount.set()`, `this.models.refreshWebGpu()`, `this.refreshRagStatus()`, `this.registry.list()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.retrySetup`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:59`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.bootstrap.retry()`, `this.mcpToolCount.set()`, `this.refreshRagStatus()`, `this.registry.list()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.forceReindex`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:65`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.models.loadDefaultEmbeddingModel()`, `this.rag.ensureIndex()`, `this.ragBusy.set()`, `this.ragStatus.set()`, `this.refreshRagStatus()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.unload`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:78`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.models.disposeAll()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.webGpuSeverity`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:82`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `'success' | 'danger' | 'warn'`
- **Calls:** `this.models.webGpuOk()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.webGpuLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:90`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `this.models.webGpuOk()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.bootstrapProgressPercent`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:98`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `number`
- **Calls:** `Math.round()`, `this.bootstrap.currentProgress()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.ragProgressPercent`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:102`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `number`
- **Calls:** `Math.round()`, `this.rag.indexProgress()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.ragError`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:106`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `string | null`
- **Calls:** `this.rag.lastIndexError()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.bootstrapSeverity`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:110`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `'success' | 'danger' | 'warn' | 'info'`
- **Calls:** `this.bootstrap.phase()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.bootstrapLabel`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:123`
- **Export:** no
- **Visibility:** protected
- **Parameters:** *(none)*
- **Returns:** `string`
- **Calls:** `this.bootstrap.phase()`
- **Called by:** see module reverse index / flow diagrams

### `SettingsPage.refreshRagStatus`
- **Kind:** method
- **File:** `frontend/src/app/features/settings/settings.page.ts:136`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `Promise<void>`
- **Calls:** `this.rag.indexStatus()`, `this.ragStatus.set()`
- **Called by:** `SettingsPage.ngOnInit`, `SettingsPage.retrySetup`, `SettingsPage.forceReindex`
