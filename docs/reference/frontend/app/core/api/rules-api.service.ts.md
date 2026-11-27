# `frontend/src/app/core/api/rules-api.service.ts`

Generated API reference. Symbols: **4**.

## Reverse call index (same-file)

- `get` ← `RulesApiService.getDocument`, `RulesApiService.getMetadata`, `RulesApiService.getRulesGraph`

## Symbols

### `RulesApiService`
- **Kind:** class
- **File:** `frontend/src/app/core/api/rules-api.service.ts:16`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Injectable({ providedIn: 'root' })`
- **Called by:** see module reverse index / flow diagrams

### `RulesApiService.getMetadata`
- **Kind:** method
- **File:** `frontend/src/app/core/api/rules-api.service.ts:20`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Observable<ComprehensiveRulesMetadata>`
- **Calls:** `this.http.get()`
- **Called by:** see module reverse index / flow diagrams

### `RulesApiService.getDocument`
- **Kind:** method
- **File:** `frontend/src/app/core/api/rules-api.service.ts:24`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Observable<ComprehensiveRulesDocument>`
- **Calls:** `this.http.get()`
- **Called by:** see module reverse index / flow diagrams

### `RulesApiService.getRulesGraph`
- **Kind:** method
- **File:** `frontend/src/app/core/api/rules-api.service.ts:28`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Observable<RulesGraphDocument>`
- **Calls:** `this.http.get()`
- **Called by:** see module reverse index / flow diagrams
