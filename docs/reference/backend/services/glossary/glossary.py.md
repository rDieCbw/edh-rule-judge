# `backend/app/services/glossary/glossary.py`

Generated API reference. Symbols: **25**.

## Reverse call index (same-file)

- `GlossaryDocument` ← `load_glossary`
- `GlossaryEntry` ← `_match_online_term`
- `GlossaryLocaleText` ← `_match_online_term`
- `GlossaryLookupResult` ← `lookup_glossary`
- `GlossaryMeta` ← `load_glossary`
- `_GlossaryHtmlParser` ← `fetch_wizards_glossary_entries`
- `__init__` ← `_GlossaryHtmlParser.__init__`
- `_english_keyword_set` ← `_match_online_term`
- `_flush_paragraph` ← `_GlossaryHtmlParser.handle_endtag`, `_GlossaryHtmlParser.handle_starttag`
- `_http_get` ← `_http_get_text`
- `_http_get_text` ← `fetch_wizards_glossary_entries`
- `_locale_from_hint` ← `resolve_online_and_persist`
- `_match_online_term` ← `resolve_online_and_persist`
- `_normalize` ← `_english_keyword_set`, `_match_online_term`, `find_in_document`
- `_slug_id` ← `_match_online_term`
- `_wizards_locale_path` ← `_match_online_term`, `fetch_wizards_glossary_entries`
- `add` ← `_english_keyword_set`
- `any` ← `_GlossaryHtmlParser._flush_paragraph`
- `append` ← `_GlossaryHtmlParser._flush_paragraph`, `_GlossaryHtmlParser.handle_data`, `upsert_entry`
- `dumps` ← `save_glossary`
- `ensure_fresh` ← `lookup_glossary`
- `exists` ← `load_glossary`
- `feed` ← `fetch_wizards_glossary_entries`
- `fetch_wizards_glossary_entries` ← `_match_online_term`
- `find_in_document` ← `lookup_glossary`
- `findall` ← `_match_online_term`
- `get` ← `_english_keyword_set`, `_http_get_text`, `_locale_from_hint`
- `get_catalog` ← `_english_keyword_set`
- `get_document` ← `ensure_fresh`
- `glossary_path` ← `load_glossary`, `save_glossary`
- `isinstance` ← `_english_keyword_set`
- `islower` ← `_match_online_term`
- `isoformat` ← `ensure_fresh`, `load_glossary`, `upsert_entry`
- `join` ← `_GlossaryHtmlParser._flush_paragraph`, `_GlossaryHtmlParser.handle_endtag`, `_normalize`
- `json` ← `_english_keyword_set`
- `len` ← `_GlossaryHtmlParser.handle_endtag`
- `list` ← `_match_online_term`
- `load_glossary` ← `ensure_fresh`, `lookup_glossary`, `resolve_online_and_persist`
- `loads` ← `load_glossary`
- `lower` ← `_locale_from_hint`, `_match_online_term`, `_normalize`, `_slug_id`
- `mkdir` ← `save_glossary`
- `model_dump` ← `save_glossary`
- `model_validate` ← `load_glossary`
- `now` ← `ensure_fresh`, `load_glossary`, `upsert_entry`
- `raise_for_status` ← `_http_get_text`
- `read_text` ← `load_glossary`
- `replace` ← `_locale_from_hint`, `find_in_document`, `save_glossary`, `scryfall_catalog_name_for_tool`
- `resolve_online_and_persist` ← `lookup_glossary`
- `save_glossary` ← `ensure_fresh`, `resolve_online_and_persist`
- `set` ← `_english_keyword_set`, `_match_online_term`
- `split` ← `_GlossaryHtmlParser._flush_paragraph`, `_GlossaryHtmlParser.handle_endtag`, `_locale_from_hint`, `_normalize`
- `startswith` ← `_locale_from_hint`
- `strip` ← `_GlossaryHtmlParser._flush_paragraph`, `_GlossaryHtmlParser.handle_endtag`, `_locale_from_hint`, `_normalize`, `_slug_id`
- `sub` ← `_slug_id`
- `super` ← `_GlossaryHtmlParser.__init__`
- `title` ← `_match_online_term`
- `upsert_entry` ← `resolve_online_and_persist`
- `values` ← `find_in_document`
- `with_suffix` ← `save_glossary`
- `write_text` ← `save_glossary`

## Symbols

### `glossary_path`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:34`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `Path`
- **Calls:** *(none in body)*
- **Called by:** `load_glossary`, `save_glossary`

### `set_glossary_path`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:38`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `path`: `Path | None`
- **Returns:** `None`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `set_http_get`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:44`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `fn`: `Callable[[str], str] | None`
- **Returns:** `None`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `_normalize`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:50`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `text`: `str`
- **Returns:** `str`
- **Calls:** `' '.join()`, `text.strip()`, `text.strip().lower()`, `text.strip().lower().split()`
- **Called by:** `_english_keyword_set`, `_match_online_term`, `find_in_document`

### `_slug_id`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:54`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `english_canonical`: `str`
- **Returns:** `str`
- **Calls:** `english_canonical.lower()`, `re.sub('[^a-z0-9]+', '_', english_canonical.lower()).strip()`, `re.sub()`
- **Called by:** `_match_online_term`

### `load_glossary`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:58`
- **Export:** yes
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `GlossaryDocument`
- **Calls:** `GlossaryDocument()`, `GlossaryDocument.model_validate()`, `GlossaryMeta()`, `datetime.now()`, `datetime.now(timezone.utc).isoformat()`, `glossary_path()`, `json.loads()`, `path.exists()`, `path.read_text()`
- **Called by:** `ensure_fresh`, `lookup_glossary`, `resolve_online_and_persist`

### `save_glossary`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:73`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `doc`: `GlossaryDocument`
- **Returns:** `None`
- **Calls:** `doc.model_dump()`, `glossary_path()`, `json.dumps()`, `path.parent.mkdir()`, `path.with_suffix()`, `tmp.replace()`, `tmp.write_text()`
- **Called by:** `ensure_fresh`, `resolve_online_and_persist`

### `find_in_document`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:85`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `doc`: `GlossaryDocument`
  - `term`: `str`
- **Returns:** `tuple[GlossaryEntry, str] | None`
- **Calls:** `_normalize()`, `entry.id.replace()`, `entry.locales.values()`
- **Called by:** `lookup_glossary`

### `_locale_from_hint`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:119`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `language_hint`: `str | None`
- **Returns:** `str`
- **Calls:** `_ISO639_2_TO_1.get()`, `code.split()`, `language_hint.strip()`, `language_hint.strip().lower()`, `language_hint.strip().lower().replace()`, `primary.startswith()`
- **Called by:** `resolve_online_and_persist`

### `_wizards_locale_path`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:135`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `locale`: `str`
- **Returns:** `str`
- **Calls:** *(none in body)*
- **Called by:** `_match_online_term`, `fetch_wizards_glossary_entries`

### `_GlossaryHtmlParser`
- **Kind:** class
- **File:** `backend/app/services/glossary/glossary.py:143`
- **Export:** no
- **Visibility:** private
- **Called by:** `fetch_wizards_glossary_entries`

### `_GlossaryHtmlParser.__init__`
- **Kind:** method
- **File:** `backend/app/services/glossary/glossary.py:146`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `self`: `Any`
- **Returns:** `None`
- **Calls:** `super()`, `super().__init__()`
- **Called by:** `_GlossaryHtmlParser.__init__`

### `_GlossaryHtmlParser.handle_starttag`
- **Kind:** method
- **File:** `backend/app/services/glossary/glossary.py:155`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `self`: `Any`
  - `tag`: `str`
  - `attrs`: `list[tuple[str, str | None]]`
- **Returns:** `None`
- **Calls:** `self._flush_paragraph()`
- **Called by:** see module reverse index / flow diagrams

### `_GlossaryHtmlParser.handle_endtag`
- **Kind:** method
- **File:** `backend/app/services/glossary/glossary.py:164`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `self`: `Any`
  - `tag`: `str`
- **Returns:** `None`
- **Calls:** `' '.join(''.join(self._heading_buf).split()).strip()`, `' '.join()`, `''.join()`, `''.join(self._heading_buf).split()`, `len()`, `self._flush_paragraph()`
- **Called by:** see module reverse index / flow diagrams

### `_GlossaryHtmlParser.handle_data`
- **Kind:** method
- **File:** `backend/app/services/glossary/glossary.py:176`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `self`: `Any`
  - `data`: `str`
- **Returns:** `None`
- **Calls:** `self._heading_buf.append()`, `self._p_buf.append()`
- **Called by:** see module reverse index / flow diagrams

### `_GlossaryHtmlParser._flush_paragraph`
- **Kind:** method
- **File:** `backend/app/services/glossary/glossary.py:182`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `self`: `Any`
- **Returns:** `None`
- **Calls:** `' '.join(''.join(self._p_buf).split()).strip()`, `' '.join()`, `''.join()`, `''.join(self._p_buf).split()`, `any()`, `self.entries.append()`
- **Called by:** `_GlossaryHtmlParser.handle_endtag`, `_GlossaryHtmlParser.handle_starttag`

### `_http_get_text`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:195`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `url`: `str`
- **Returns:** `str`
- **Calls:** `_http_get()`, `httpx.get()`, `response.raise_for_status()`
- **Called by:** `fetch_wizards_glossary_entries`

### `fetch_wizards_glossary_entries`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:208`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `locale`: `str`
- **Returns:** `list[tuple[str, str]]`
- **Calls:** `_GlossaryHtmlParser()`, `_http_get_text()`, `_wizards_locale_path()`, `parser.feed()`
- **Called by:** `_match_online_term`

### `_english_keyword_set`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:217`
- **Export:** no
- **Visibility:** private
- **Parameters:** *(none)*
- **Returns:** `set[str]`
- **Calls:** `_normalize()`, `data.get()`, `get_catalog()`, `httpx.get()`, `httpx.get(_MTGJSON_KEYWORDS_URL, timeout=15.0).json()`, `isinstance()`, `names.add()`, `raw.get()`, `set()`
- **Called by:** `_match_online_term`

### `_match_online_term`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:242`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `term`: `str`
  - `locale`: `str`
- **Returns:** `GlossaryEntry | None`
- **Calls:** `GlossaryEntry()`, `GlossaryLocaleText()`, `_english_keyword_set()`, `_normalize()`, `_slug_id()`, `_wizards_locale_path()`, `en_def.lower()`, `en_title.lower()`, `english_canonical.islower()`, `english_canonical.title()`, `fetch_wizards_glossary_entries()`, `list()`, `local_def.lower()`, `local_title.lower()`, `re.findall()`, `set()`
- **Called by:** `resolve_online_and_persist`

### `upsert_entry`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:343`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `doc`: `GlossaryDocument`
  - `entry`: `GlossaryEntry`
- **Returns:** `GlossaryDocument`
- **Calls:** `datetime.now()`, `datetime.now(timezone.utc).isoformat()`, `entries.append()`
- **Called by:** `resolve_online_and_persist`

### `resolve_online_and_persist`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:351`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `term`: `str`
  - `language_hint`: `str | None` — optional default=None
- **Returns:** `GlossaryEntry | None`
- **Calls:** `_locale_from_hint()`, `_match_online_term()`, `load_glossary()`, `save_glossary()`, `upsert_entry()`
- **Called by:** `lookup_glossary`

### `ensure_fresh`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:366`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `cr_version`: `str | None` — optional default=None
- **Returns:** `GlossaryMeta`
- **Calls:** `datetime.now()`, `datetime.now(timezone.utc).isoformat()`, `get_document()`, `load_glossary()`, `save_glossary()`
- **Called by:** `lookup_glossary`

### `lookup_glossary`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:387`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `term`: `str`
  - `language`: `str | None` — optional default=None
  - `allow_online`: `bool` — optional default=True
- **Returns:** `GlossaryLookupResult`
- **Calls:** `GlossaryLookupResult()`, `ensure_fresh()`, `find_in_document()`, `load_glossary()`, `resolve_online_and_persist()`
- **Called by:** see module reverse index / flow diagrams

### `scryfall_catalog_name_for_tool`
- **Kind:** function
- **File:** `backend/app/services/glossary/glossary.py:443`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `name`: `str`
- **Returns:** `str`
- **Calls:** `name.replace()`
- **Called by:** see module reverse index / flow diagrams
