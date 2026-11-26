# `frontend/src/app/features/chat/pipes/markdown.pipe.ts`

Generated API reference. Symbols: **2**.

## Reverse call index (same-file)

- `parse` ← `MarkdownPipe.transform`
- `sanitize` ← `MarkdownPipe.transform`

## Symbols

### `MarkdownPipe`
- **Kind:** class
- **File:** `frontend/src/app/features/chat/pipes/markdown.pipe.ts:10`
- **Export:** yes
- **Visibility:** public
- **Decorators:** `@Pipe({
  name: 'markdown',
  pure: true,
})`
- **Called by:** see module reverse index / flow diagrams

### `MarkdownPipe.transform`
- **Kind:** method
- **File:** `frontend/src/app/features/chat/pipes/markdown.pipe.ts:15`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `value`: `string | null | undefined`
- **Returns:** `string`
- **Calls:** `DOMPurify.sanitize()`, `marked.parse()`
- **Called by:** see module reverse index / flow diagrams
