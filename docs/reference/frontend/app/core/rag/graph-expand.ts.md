# `frontend/src/app/core/rag/graph-expand.ts`

Generated API reference. Symbols: **19**.

## Reverse call index (same-file)

- `add` ← `expandRulesClosure`, `partitionRuleTiers`, `uniqueRefs`
- `Boolean` ← `expandRulesClosure`
- `buildHintTokens` ← `buildHintTokenSet`, `expandRulesClosure`
- `ceil` ← `estimateTokens`
- `classifyGranularity` ← `expandRulesClosure`, `shouldFollowEdge`
- `delete` ← `expandRulesClosure`
- `entries` ← `partitionRuleTiers`
- `estimateTokens` ← `expandRulesClosure`, `formatClosurePassages`, `formatClosurePassagesWithRefs`, `pruneRuleSet`
- `filter` ← `buildHintTokens`, `expandRulesClosure`
- `get` ← `buildFallbackInterpretationPlan`, `expandRulesClosure`, `partitionRuleTiers`, `pruneRuleSet`, `shouldFollowEdge`
- `has` ← `buildFallbackInterpretationPlan`, `expandRulesClosure`, `partitionRuleTiers`, `pickSectionChildren`, `pruneRuleSet`, `rank`, `shouldFollowEdge`, `sortNodesByRelevance`, `tokenOverlap`, `uniqueRefs`
- `indexOf` ← `expandRulesClosure`
- `inferNodeKind` ← `shouldFollowEdge`
- `join` ← `buildHintTokens`, `formatClosurePassages`, `formatClosurePassagesWithRefs`
- `keys` ← `expandRulesClosure`, `partitionRuleTiers`
- `localeCompare` ← `sortNodesByRelevance`
- `map` ← `buildFallbackInterpretationPlan`, `expandRulesClosure`, `partitionRuleTiers`, `pickSectionChildren`, `pruneRuleSet`, `sortNodesByRelevance`
- `match` ← `buildHintTokens`, `tokenOverlap`
- `max` ← `estimateTokens`, `expandRulesClosure`
- `pickSectionChildren` ← `expandRulesClosure`
- `pruneRuleSet` ← `expandRulesClosure`
- `push` ← `buildFallbackInterpretationPlan`, `expandRulesClosure`, `formatClosurePassages`, `formatClosurePassagesWithRefs`, `pickSectionChildren`, `pruneRuleSet`, `uniqueRefs`
- `rank` ← `sortNodesByRelevance`
- `reduce` ← `expandRulesClosure`
- `set` ← `expandRulesClosure`
- `shift` ← `expandRulesClosure`
- `shouldFollowEdge` ← `expandRulesClosure`
- `slice` ← `expandRulesClosure`, `pickSectionChildren`
- `some` ← `expandRulesClosure`, `partitionRuleTiers`
- `sort` ← `expandRulesClosure`, `pickSectionChildren`, `pruneRuleSet`, `sortNodesByRelevance`
- `sortNodesByRelevance` ← `formatClosurePassages`, `formatClosurePassagesWithRefs`
- `startsWith` ← `buildFallbackInterpretationPlan`, `partitionRuleTiers`, `pickSectionChildren`, `pruneRuleSet`
- `test` ← `buildFallbackInterpretationPlan`, `classifyGranularity`, `inferNodeKind`, `partitionRuleTiers`, `pruneRuleSet`
- `tokenOverlap` ← `pickSectionChildren`, `pruneRuleSet`, `shouldFollowEdge`
- `toLowerCase` ← `buildFallbackInterpretationPlan`, `buildHintTokens`, `expandRulesClosure`, `partitionRuleTiers`, `pickSectionChildren`, `pruneRuleSet`, `rank`, `shouldFollowEdge`, `sortNodesByRelevance`, `tokenOverlap`, `uniqueRefs`
- `trim` ← `classifyGranularity`, `expandRulesClosure`, `inferNodeKind`, `uniqueRefs`
- `uniqueRefs` ← `buildFallbackInterpretationPlan`, `expandRulesClosure`, `partitionRuleTiers`

## Symbols

### `expandRulesClosure`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:26`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `graph`: `RulesGraphDocument`
  - `seeds`: `string[]`
  - `budget`: `GraphExpandBudget` — (optional) default=DEFAULT_GRAPH_EXPAND_BUDGET
  - `hints`: `GraphExpandHints` — (optional) default={}
- **Returns:** `GraphExpandResult`
- **Calls:** `(hints.preferredRuleRefs ?? []).map()`, `(outEdges.get(item.ref) ?? []).some()`, `Boolean()`, `EDGE_ORDER.indexOf()`, `Math.max()`, `[...before].filter()`, `[...visited]
    .map((id) => byRef.get(id))
    .filter()`, `[...visited]
    .map()`, `before.filter()`, `buildHintTokens()`, `byRef.get()`, `byRef.has()`, `classifyGranularity()`, `droppedRefs.slice()`, `estimateTokens()`, `expandedFrom.map()`, `graph.nodes.map()`, `kept.has()`, `keptKeys.has()`, `list.push()`, `list.sort()`, `outEdges.get()`, `outEdges.set()`, `pickSectionChildren()`, `pruneRuleSet()`, `queue.filter()`, `queue.push()`, `queue.shift()`, `queue.some()`, `r.trim()`, `r.trim().toLowerCase()`, `reachByRef.delete()`, `reachByRef.keys()`, `reachByRef.set()`, `ruleSet.map()`, `ruleSet.reduce()`, `ruleSet.some()`, `s.toLowerCase()`, `shouldFollowEdge()`, `trail.push()`, `uniqueRefs()`, `uniqueRefs(seeds).filter()`, `uniqueRefs(seeds).map()`, `visited.add()`, `visited.has()`
- **Called by:** see module reverse index / flow diagrams

### `QueueItem`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:61`
- **Export:** no
- **Visibility:** public
- **Returns:** `{ ref: string; depth: number; reach: RuleReachKind }`
- **Called by:** see module reverse index / flow diagrams

### `FollowResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:279`
- **Export:** no
- **Visibility:** public
- **Returns:** `| { ok: true; nextReach: RuleReachKind }
  | { ok: false; reason: string }`
- **Called by:** see module reverse index / flow diagrams

### `shouldFollowEdge`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:283`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `edge`: `RulesGraphEdge`
  - `fromNode`: `RulesGraphNode`
  - `byRef`: `Map<string, RulesGraphNode>`
  - `visited`: `Set<string>`
  - `fromReach`: `RuleReachKind`
  - `hintTokens`: `Set<string>`
  - `preferred`: `Set<string>`
- **Returns:** `FollowResult`
- **Calls:** `byRef.get()`, `byRef.has()`, `classifyGranularity()`, `edge.to.toLowerCase()`, `inferNodeKind()`, `preferred.has()`, `tokenOverlap()`, `visited.has()`
- **Called by:** `expandRulesClosure`

### `pickSectionChildren`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:334`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `sectionId`: `string`
  - `byRef`: `Map<string, RulesGraphNode>`
  - `hintTokens`: `Set<string>`
  - `preferred`: `Set<string>`
  - `limit`: `number`
- **Returns:** `string[]`
- **Calls:** `key.startsWith()`, `preferred.has()`, `ref.toLowerCase()`, `scored.push()`, `scored.slice()`, `scored.slice(0, limit).map()`, `scored.sort()`, `sectionId.toLowerCase()`, `tokenOverlap()`
- **Called by:** `expandRulesClosure`

### `pruneRuleSet`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:358`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `seeds`: `string[]`
  - `hintTokens`: `Set<string>`
  - `preferred`: `Set<string>`
  - `reachByRef`: `Map<string, RuleReachKind>`
  - `budget`: `GraphExpandBudget`
- **Returns:** `RulesGraphNode[]`
- **Calls:** `/[a-z]$/i.test()`, `estimateTokens()`, `kept.push()`, `key.startsWith()`, `node.ruleRef.toLowerCase()`, `nodes.map()`, `preferred.has()`, `reachByRef.get()`, `s.toLowerCase()`, `scored.sort()`, `seedSet.has()`, `seeds.map()`, `tokenOverlap()`
- **Called by:** `expandRulesClosure`

### `partitionRuleTiers`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:419`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
  - `reachByRef`: `Record<string, RuleReachKind>` — (optional)
- **Returns:** `{ core: Set<string>; peripheral: Set<string> }`
- **Calls:** `/[a-z]$/i.test()`, `Object.entries()`, `Object.keys()`, `[...core].some()`, `c.toLowerCase()`, `core.add()`, `core.has()`, `key.startsWith()`, `n.ruleRef.toLowerCase()`, `node.parentRef?.toLowerCase()`, `node.ruleRef.toLowerCase()`, `peripheral.add()`, `present.get()`, `present.has()`, `ref.toLowerCase()`, `ruleSet.map()`, `s.toLowerCase()`, `seed.toLowerCase()`, `uniqueRefs()`, `uniqueRefs(seeds).some()`
- **Called by:** see module reverse index / flow diagrams

### `sortNodesByRelevance`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:501`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `seeds`: `string[]`
  - `reachByRef`: `Record<string, RuleReachKind>` — (optional)
- **Returns:** `RulesGraphNode[]`
- **Calls:** `[...nodes].sort()`, `a.ruleRef.localeCompare()`, `n.ruleRef.toLowerCase()`, `rank()`, `s.toLowerCase()`, `seedSet.has()`, `seeds.map()`
- **Called by:** `formatClosurePassages`, `formatClosurePassagesWithRefs`

### `rank`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:507`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `n`: `RulesGraphNode`
- **Returns:** `number`
- **Calls:** `n.ruleRef.toLowerCase()`, `seedSet.has()`
- **Called by:** `sortNodesByRelevance`

### `buildHintTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:525`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `hints`: `GraphExpandHints`
- **Returns:** `Set<string>`
- **Calls:** `[
    hints.queryText ?? '',
    ...(hints.englishCanonicals ?? []),
    ...(hints.preferredRuleRefs ?? []),
  ]
    .join(' ')
    .toLowerCase()`, `[
    hints.queryText ?? '',
    ...(hints.englishCanonicals ?? []),
    ...(hints.preferredRuleRefs ?? []),
  ]
    .join()`, `blob.match()`, `tokens.filter()`
- **Called by:** `expandRulesClosure`, `buildHintTokenSet`

### `tokenOverlap`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:537`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `hints`: `Set<string>`
- **Returns:** `number`
- **Calls:** `hints.has()`, `text.toLowerCase()`, `text.toLowerCase().match()`
- **Called by:** `shouldFollowEdge`, `pickSectionChildren`, `pruneRuleSet`

### `buildHintTokenSet`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:551`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `hints`: `GraphExpandHints`
- **Returns:** `Set<string>`
- **Calls:** `buildHintTokens()`
- **Called by:** see module reverse index / flow diagrams

### `classifyGranularity`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:555`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'rule' | 'section'`
- **Calls:** `/^\d{3}$/.test()`, `ruleId.trim()`
- **Called by:** `expandRulesClosure`, `shouldFollowEdge`

### `inferNodeKind`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:559`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'section' | 'keyword' | 'rule'`
- **Calls:** `/^\d{3}$/.test()`, `/^\d{3}\.\d+[a-z]?$/i.test()`, `ruleId.trim()`
- **Called by:** `shouldFollowEdge`

### `estimateTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:572`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `number`
- **Calls:** `Math.ceil()`, `Math.max()`
- **Called by:** `expandRulesClosure`, `pruneRuleSet`, `formatClosurePassages`, `formatClosurePassagesWithRefs`

### `uniqueRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:576`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `refs`: `string[]`
- **Returns:** `string[]`
- **Calls:** `id.toLowerCase()`, `out.push()`, `raw.trim()`, `seen.add()`, `seen.has()`
- **Called by:** `expandRulesClosure`, `partitionRuleTiers`, `buildFallbackInterpretationPlan`

### `formatClosurePassages`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:595`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `maxTokens`: `number`
  - `options`: `{
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
  }` — (optional) default={}
- **Returns:** `string`
- **Calls:** `estimateTokens()`, `injected.push()`, `lines.join()`, `lines.push()`, `sortNodesByRelevance()`
- **Called by:** see module reverse index / flow diagrams

### `formatClosurePassagesWithRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:628`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `maxTokens`: `number`
  - `options`: `{
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
  }` — (optional) default={}
- **Returns:** `{ text: string; injectedRuleRefs: string[] }`
- **Calls:** `estimateTokens()`, `injectedRuleRefs.push()`, `lines.join()`, `lines.push()`, `sortNodesByRelevance()`
- **Called by:** see module reverse index / flow diagrams

### `buildFallbackInterpretationPlan`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:661`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `{ steps: { label: string; ruleRefs: string[] }[] }`
- **Calls:** `/[a-z]$/i.test()`, `key.startsWith()`, `n.ruleRef.toLowerCase()`, `node.ruleRef.toLowerCase()`, `present.get()`, `present.has()`, `refs.push()`, `ruleSet.map()`, `seed.toLowerCase()`, `steps.push()`, `uniqueRefs()`
- **Called by:** see module reverse index / flow diagrams
