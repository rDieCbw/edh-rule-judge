# `backend/app/services/comprehensive_rules/parser.py`

Generated API reference. Symbols: **9**.

## Reverse call index (same-file)

- `ComprehensiveRulesDocument` ← `parse_comprehensive_rules_txt`
- `ComprehensiveRulesMetadata` ← `parse_comprehensive_rules_txt`
- `RuleEntry` ← `_MutableRule.to_entry`
- `RulesSection` ← `parse_comprehensive_rules_txt`
- `ValueError` ← `_extract_body_lines`, `_lettered_parent`, `_parse_effective_date`
- `_MutableRule` ← `parse_comprehensive_rules_txt`
- `_ensure_parent_link` ← `parse_comprehensive_rules_txt`
- `_extract_body_lines` ← `parse_comprehensive_rules_txt`
- `_extract_cross_references` ← `_MutableRule.to_entry`
- `_lettered_parent` ← `parse_comprehensive_rules_txt`
- `_parse_effective_date` ← `parse_comprehensive_rules_txt`
- `append` ← `_MutableRule.to_entry`, `_ensure_parent_link`, `_extract_body_lines`, `_extract_cross_references`, `parse_comprehensive_rules_txt`
- `date` ← `_parse_effective_date`
- `enumerate` ← `_extract_body_lines`
- `finditer` ← `_extract_cross_references`
- `get` ← `_ensure_parent_link`
- `group` ← `_extract_cross_references`, `_lettered_parent`, `_parse_effective_date`, `parse_comprehensive_rules_txt`
- `isoformat` ← `parse_comprehensive_rules_txt`
- `len` ← `_extract_body_lines`, `parse_comprehensive_rules_txt`
- `list` ← `_MutableRule.to_entry`
- `match` ← `_extract_body_lines`, `_lettered_parent`, `parse_comprehensive_rules_txt`
- `range` ← `_extract_body_lines`
- `replace` ← `parse_comprehensive_rules_txt`
- `search` ← `_parse_effective_date`
- `split` ← `parse_comprehensive_rules_txt`
- `startswith` ← `_extract_body_lines`
- `strip` ← `_extract_body_lines`, `_parse_effective_date`, `parse_comprehensive_rules_txt`
- `strptime` ← `_parse_effective_date`
- `to_entry` ← `parse_comprehensive_rules_txt`

## Symbols

### `parse_comprehensive_rules_txt`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:31`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `str`
- **Returns:** `ComprehensiveRulesDocument`
- **Calls:** `ComprehensiveRulesDocument()`, `ComprehensiveRulesMetadata()`, `RulesSection()`, `_CHAPTER_RE.match()`, `_EXAMPLE_RE.match()`, `_LETTERED_RULE_RE.match()`, `_MAJOR_SECTION_RE.match()`, `_MutableRule()`, `_NUMBERED_RULE_RE.match()`, `_ensure_parent_link()`, `_extract_body_lines()`, `_lettered_parent()`, `_parse_effective_date()`, `chapter_match.group()`, `chapter_match.group(2).strip()`, `example_match.group()`, `example_match.group(1).strip()`, `f'{existing.text} {line}'.strip()`, `len()`, `lettered_match.group()`, `lettered_match.group(2).strip()`, `major_match.group()`, `major_match.group(2).strip()`, `numbered_match.group()`, `numbered_match.group(2).strip()`, `published_at.isoformat()`, `raw.strip()`, `rule_id.split()`, `rules_map[current_rule_id].examples.append()`, `rules_map[rule_id].to_entry()`, `rules_ordered.append()`, `section_by_id[parent].subsection_ids.append()`, `sections.append()`, `text.replace('\r\n', '\n').replace('\r', '\n').split()`, `text.replace('\r\n', '\n').replace()`, `text.replace()`
- **Called by:** see module reverse index / flow diagrams

### `_MutableRule`
- **Kind:** class
- **File:** `backend/app/services/comprehensive_rules/parser.py:159`
- **Export:** no
- **Visibility:** private
- **Called by:** `parse_comprehensive_rules_txt`

### `_MutableRule.__init__`
- **Kind:** method
- **File:** `backend/app/services/comprehensive_rules/parser.py:170`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `self`: `Any`
  - `rule_id`: `str` — optional
  - `text`: `str` — optional
  - `section_id`: `str` — optional
  - `parent_id`: `str | None` — optional
  - `depth`: `int` — optional
- **Returns:** `None`
- **Calls:** *(none in body)*
- **Called by:** see module reverse index / flow diagrams

### `_MutableRule.to_entry`
- **Kind:** method
- **File:** `backend/app/services/comprehensive_rules/parser.py:187`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `self`: `Any`
  - `exclude_self`: `bool` — optional
- **Returns:** `RuleEntry`
- **Calls:** `RuleEntry()`, `_extract_cross_references()`, `list()`, `refs.append()`
- **Called by:** `parse_comprehensive_rules_txt`

### `_parse_effective_date`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:205`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `lines`: `Iterable[str]`
- **Returns:** `date`
- **Calls:** `ValueError()`, `_EFFECTIVE_RE.search()`, `datetime.strptime()`, `datetime.strptime(raw, '%B %d, %Y').date()`, `line.strip()`, `match.group()`, `match.group(1).strip()`
- **Called by:** `parse_comprehensive_rules_txt`

### `_extract_body_lines`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:214`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `lines`: `list[str]`
- **Returns:** `list[str]`
- **Calls:** `ValueError()`, `_MAJOR_SECTION_RE.match()`, `enumerate()`, `len()`, `line.strip()`, `line.strip().startswith()`, `lines[index].strip()`, `major_hits.append()`, `range()`
- **Called by:** `parse_comprehensive_rules_txt`

### `_lettered_parent`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:232`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `rule_id`: `str`
- **Returns:** `str`
- **Calls:** `ValueError()`, `match.group()`, `re.match()`
- **Called by:** `parse_comprehensive_rules_txt`

### `_ensure_parent_link`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:240`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `rules_map`: `dict[str, _MutableRule]`
  - `parent_id`: `str`
  - `child_id`: `str`
- **Returns:** `None`
- **Calls:** `parent.children_ids.append()`, `rules_map.get()`
- **Called by:** `parse_comprehensive_rules_txt`

### `_extract_cross_references`
- **Kind:** function
- **File:** `backend/app/services/comprehensive_rules/parser.py:250`
- **Export:** no
- **Visibility:** private
- **Parameters:**
  - `text`: `str`
  - `self_id`: `str | None`
- **Returns:** `list[str]`
- **Calls:** `_RULE_REF_RE.finditer()`, `match.group()`, `seen.append()`
- **Called by:** `_MutableRule.to_entry`
