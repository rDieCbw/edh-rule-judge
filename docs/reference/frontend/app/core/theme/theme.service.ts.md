# `frontend/src/app/core/theme/theme.service.ts`

Generated API reference. Symbols: **7**.

## Reverse call index (same-file)

- `add` ← `ThemeService.apply`
- `apply` ← `ThemeService.constructor`, `ThemeService.setTheme`
- `getItem` ← `ThemeService.readInitial`
- `matchMedia` ← `ThemeService.readInitial`
- `remove` ← `ThemeService.apply`
- `set` ← `ThemeService.setTheme`
- `setItem` ← `ThemeService.setTheme`
- `setTheme` ← `ThemeService.toggle`
- `theme` ← `ThemeService.constructor`, `ThemeService.toggle`

## Symbols

### `AppTheme`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/theme/theme.service.ts:3`
- **Export:** yes
- **Visibility:** public
- **Returns:** `'light' | 'dark'`
- **Called by:** see module reverse index / flow diagrams

### `ThemeService`
- **Kind:** class
- **File:** `frontend/src/app/core/theme/theme.service.ts:7`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable({ providedIn: 'root' })`
- **Called by:** see module reverse index / flow diagrams

### `ThemeService.constructor`
- **Kind:** constructor
- **File:** `frontend/src/app/core/theme/theme.service.ts:11`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `unknown`
- **Calls:** `this.apply()`, `this.theme()`
- **Called by:** see module reverse index / flow diagrams

### `ThemeService.setTheme`
- **Kind:** method
- **File:** `frontend/src/app/core/theme/theme.service.ts:15`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `theme`: `AppTheme`
- **Returns:** `void`
- **Calls:** `localStorage.setItem()`, `this.apply()`, `this.theme.set()`
- **Called by:** `ThemeService.toggle`

### `ThemeService.toggle`
- **Kind:** method
- **File:** `frontend/src/app/core/theme/theme.service.ts:25`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `void`
- **Calls:** `this.setTheme()`, `this.theme()`
- **Called by:** see module reverse index / flow diagrams

### `ThemeService.readInitial`
- **Kind:** method
- **File:** `frontend/src/app/core/theme/theme.service.ts:29`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `AppTheme`
- **Calls:** `localStorage.getItem()`, `matchMedia()`
- **Called by:** see module reverse index / flow diagrams

### `ThemeService.apply`
- **Kind:** method
- **File:** `frontend/src/app/core/theme/theme.service.ts:47`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `theme`: `AppTheme`
- **Returns:** `void`
- **Calls:** `root.classList.add()`, `root.classList.remove()`
- **Called by:** `ThemeService.constructor`, `ThemeService.setTheme`
