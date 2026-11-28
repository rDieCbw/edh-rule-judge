# `frontend/src/app/core/rag/graph-expand.ts`

Generated API reference. Symbols: **27**.

## Reverse call index (same-file)

- `add` ← `buildInterpretationPlanFromTrail`, `collectRequiresCheckTargets`, `emitChecksAfter`, `expandRulesClosure`, `partitionRuleTiers`, `push`, `uniqueRefs`
- `append` ← `formatClosurePassagesWithRefs`
- `Boolean` ← `expandRulesClosure`
- `buildHintTokens` ← `buildHintTokenSet`, `expandRulesClosure`
- `buildInterpretationPlanFromTrail` ← `buildFallbackInterpretationPlan`
- `ceil` ← `estimateTokens`
- `checksFrom` ← `buildInterpretationPlanFromTrail`, `emitChecksAfter`
- `classifyGranularity` ← `expandRulesClosure`, `shouldFollowEdge`
- `emitChecksAfter` ← `buildInterpretationPlanFromTrail`
- `entries` ← `partitionRuleTiers`
- `estimateTokens` ← `append`, `expandRulesClosure`, `formatClosurePassagesWithRefs`
- `filter` ← `buildFallbackInterpretationPlan`, `buildHintTokens`, `buildInterpretationPlanFromTrail`, `checksFrom`, `expandRulesClosure`
- `formatClosurePassagesWithRefs` ← `formatClosurePassages`
- `get` ← `buildInterpretationPlanFromTrail`, `expandRulesClosure`, `partitionRuleTiers`, `push`, `reachOf`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`
- `has` ← `buildInterpretationPlanFromTrail`, `collectRequiresCheckTargets`, `emitChecksAfter`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `push`, `rank`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`, `tokenOverlap`, `uniqueRefs`, `wouldFollowEdge`
- `indexOf` ← `expandRulesClosure`
- `inferNodeKind` ← `shouldFollowEdge`
- `join` ← `buildHintTokens`, `formatClosurePassagesWithRefs`
- `keys` ← `partitionRuleTiers`
- `localeCompare` ← `sortNodesByRelevance`
- `map` ← `buildFallbackInterpretationPlan`, `buildInterpretationPlanFromTrail`, `collectRequiresCheckTargets`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `sortNodesByRelevance`
- `match` ← `buildHintTokens`, `tokenOverlap`
- `max` ← `estimateTokens`, `expandRulesClosure`
- `pickSectionChildren` ← `expandRulesClosure`
- `push` ← `append`, `buildInterpretationPlanFromTrail`, `collectRequiresCheckTargets`, `emitChecksAfter`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `pickSectionChildren`, `push`, `uniqueRefs`
- `rank` ← `sortNodesByRelevance`
- `reachOf` ← `scoreNodesForAuditorPrune`
- `reduce` ← `expandRulesClosure`
- `set` ← `expandRulesClosure`
- `shift` ← `expandRulesClosure`
- `shouldFollowEdge` ← `expandRulesClosure`, `wouldFollowEdge`
- `slice` ← `buildInterpretationPlanFromTrail`, `expandRulesClosure`, `pickSectionChildren`
- `some` ← `partitionRuleTiers`
- `sort` ← `buildInterpretationPlanFromTrail`, `expandRulesClosure`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `sortNodesByRelevance`
- `sortNodesByRelevance` ← `formatClosurePassagesWithRefs`
- `startsWith` ← `partitionRuleTiers`, `pickSectionChildren`, `scoreNodesForAuditorPrune`
- `test` ← `classifyGranularity`, `inferNodeKind`, `partitionRuleTiers`, `scoreNodesForAuditorPrune`
- `tokenOverlap` ← `pickSectionChildren`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`
- `toLowerCase` ← `buildHintTokens`, `buildInterpretationPlanFromTrail`, `checksFrom`, `collectRequiresCheckTargets`, `emitChecksAfter`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `push`, `rank`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`, `tokenOverlap`, `uniqueRefs`
- `trim` ← `classifyGranularity`, `expandRulesClosure`, `inferNodeKind`, `sortNodesByRelevance`, `uniqueRefs`
- `uniqueRefs` ← `buildInterpretationPlanFromTrail`, `expandRulesClosure`, `partitionRuleTiers`

## Symbols

### `expandRulesClosure`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:32`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `graph`: `RulesGraphDocument`
  - `seeds`: `string[]`
  - `_budget`: `GraphExpandBudget` — (optional) default=DEFAULT_GRAPH_EXPAND_BUDGET
  - `hints`: `GraphExpandHints` — (optional) default={}
- **Returns:** `GraphExpandResult`
- **Calls:** `(hints.preferredRuleRefs ?? []).map()`, `Boolean()`, `EDGE_ORDER.indexOf()`, `Math.max()`, `[...visited]
    .map((id) => byRef.get(id))
    .filter()`, `[...visited]
    .map()`, `buildHintTokens()`, `byRef.get()`, `byRef.has()`, `classifyGranularity()`, `estimateTokens()`, `expandedFrom.map()`, `graph.nodes.map()`, `list.push()`, `list.sort()`, `outEdges.get()`, `outEdges.set()`, `pickSectionChildren()`, `queue.push()`, `queue.shift()`, `r.trim()`, `r.trim().toLowerCase()`, `reachByRef.set()`, `ruleSet.reduce()`, `shouldFollowEdge()`, `trail.push()`, `trail.slice()`, `uniqueRefs()`, `uniqueRefs(seeds).filter()`, `visited.add()`, `visited.has()`
- **Called by:** see module reverse index / flow diagrams

### `QueueItem`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:62`
- **Export:** no
- **Visibility:** public
- **Returns:** `{ ref: string; depth: number; reach: RuleReachKind }`
- **Called by:** see module reverse index / flow diagrams

### `FollowResult`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:182`
- **Export:** no
- **Visibility:** public
- **Returns:** `| { ok: true; nextReach: RuleReachKind }
  | { ok: false; reason: string }`
- **Called by:** see module reverse index / flow diagrams

### `wouldFollowEdge`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:190`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `edge`: `RulesGraphEdge`
  - `fromNode`: `RulesGraphNode`
  - `byRef`: `Map<string, RulesGraphNode>`
  - `fromReach`: `RuleReachKind`
  - `hintTokens`: `Set<string>`
  - `preferred`: `Set<string>`
  - `opts`: `{ visited?: Set<string>; ignoreVisited?: boolean }` — (optional) default={}
- **Returns:** `FollowResult`
- **Calls:** `byRef.has()`, `shouldFollowEdge()`, `visited.has()`
- **Called by:** see module reverse index / flow diagrams

### `shouldFollowEdge`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:217`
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
- **Called by:** `expandRulesClosure`, `wouldFollowEdge`

### `pickSectionChildren`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:276`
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

### `scoreNodesForAuditorPrune`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:303`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `seeds`: `string[]`
  - `hintTokens`: `Set<string>`
  - `preferred`: `Set<string>`
  - `reachByRef`: `Map<string, RuleReachKind> | Record<string, RuleReachKind>`
  - `requiredCheckKeys`: `Set<string>`
- **Returns:** `{ node: RulesGraphNode; score: number }[]`
- **Calls:** `/[a-z]$/i.test()`, `key.startsWith()`, `node.ruleRef.toLowerCase()`, `nodes.map()`, `preferred.has()`, `reachByRef.get()`, `reachOf()`, `requiredCheckKeys.has()`, `s.toLowerCase()`, `scored.sort()`, `seedSet.has()`, `seeds.map()`, `tokenOverlap()`
- **Called by:** see module reverse index / flow diagrams

### `reachOf`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:312`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `ref`: `string`
- **Returns:** `RuleReachKind`
- **Calls:** `reachByRef.get()`
- **Called by:** `scoreNodesForAuditorPrune`

### `collectRequiresCheckTargets`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:356`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `graph`: `RulesGraphDocument`
  - `candidateRefs`: `readonly string[]`
- **Returns:** `string[]`
- **Calls:** `candidateRefs.map()`, `edge.from.toLowerCase()`, `edge.to.toLowerCase()`, `out.push()`, `present.has()`, `r.toLowerCase()`, `seen.add()`, `seen.has()`
- **Called by:** see module reverse index / flow diagrams

### `partitionRuleTiers`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:384`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:470`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `seeds`: `string[]`
  - `reachByRef`: `Record<string, RuleReachKind>` — (optional)
  - `options`: `{
    hintTokens?: Set<string>;
    pinRefs?: string[];
  }` — (optional) default={}
- **Returns:** `RulesGraphNode[]`
- **Calls:** `(options.pinRefs ?? []).map()`, `[...nodes].sort()`, `a.ruleRef.localeCompare()`, `n.ruleRef.toLowerCase()`, `pinSet.has()`, `rank()`, `s.toLowerCase()`, `s.trim()`, `s.trim().toLowerCase()`, `seedSet.has()`, `seeds.map()`, `tokenOverlap()`
- **Called by:** `formatClosurePassagesWithRefs`

### `rank`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:484`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `n`: `RulesGraphNode`
- **Returns:** `number`
- **Calls:** `n.ruleRef.toLowerCase()`, `pinSet.has()`, `seedSet.has()`
- **Called by:** `sortNodesByRelevance`

### `buildHintTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:515`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:527`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
  - `hints`: `Set<string>`
- **Returns:** `number`
- **Calls:** `hints.has()`, `text.toLowerCase()`, `text.toLowerCase().match()`
- **Called by:** `shouldFollowEdge`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `sortNodesByRelevance`

### `buildHintTokenSet`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:541`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `hints`: `GraphExpandHints`
- **Returns:** `Set<string>`
- **Calls:** `buildHintTokens()`
- **Called by:** see module reverse index / flow diagrams

### `classifyGranularity`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:545`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'rule' | 'section'`
- **Calls:** `/^\d{3}$/.test()`, `ruleId.trim()`
- **Called by:** `expandRulesClosure`, `shouldFollowEdge`

### `inferNodeKind`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:549`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'section' | 'keyword' | 'rule' | 'subrule'`
- **Calls:** `/^702\.\d+[a-z]?$/i.test()`, `/^\d{3}$/.test()`, `/^\d{3}\.\d+$/i.test()`, `/^\d{3}\.\d+[a-z]$/i.test()`, `ruleId.trim()`
- **Called by:** `shouldFollowEdge`

### `estimateTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:569`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `number`
- **Calls:** `Math.ceil()`, `Math.max()`
- **Called by:** `expandRulesClosure`, `formatClosurePassagesWithRefs`, `append`

### `uniqueRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:573`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `refs`: `string[]`
- **Returns:** `string[]`
- **Calls:** `id.toLowerCase()`, `out.push()`, `raw.trim()`, `seen.add()`, `seen.has()`
- **Called by:** `expandRulesClosure`, `partitionRuleTiers`, `buildInterpretationPlanFromTrail`

### `formatClosurePassages`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:592`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `maxTokens`: `number`
  - `options`: `{
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
    pinRefs?: string[];
    hintTokens?: Set<string>;
  }` — (optional) default={}
- **Returns:** `string`
- **Calls:** `formatClosurePassagesWithRefs()`
- **Called by:** see module reverse index / flow diagrams

### `formatClosurePassagesWithRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:610`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodes`: `RulesGraphNode[]`
  - `maxTokens`: `number`
  - `options`: `{
    seeds?: string[];
    reachByRef?: Record<string, RuleReachKind>;
    pinRefs?: string[];
    hintTokens?: Set<string>;
  }` — (optional) default={}
- **Returns:** `{
  text: string;
  injectedRuleRefs: string[];
  pinOverflow: boolean;
  omittedPinRefs: string[];
}`
- **Calls:** `append()`, `deferredPeripheral.push()`, `estimateTokens()`, `injectedKeys.has()`, `injectedRuleRefs.map()`, `injectedRuleRefs.push()`, `lines.join()`, `lines.push()`, `node.ruleRef.toLowerCase()`, `omittedPinRefs.push()`, `pin.toLowerCase()`, `pinKeys.has()`, `pinRefs.map()`, `r.toLowerCase()`, `sortNodesByRelevance()`
- **Called by:** `formatClosurePassages`

### `append`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:642`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `node`: `RulesGraphNode`
  - `force`: `boolean`
- **Returns:** `boolean`
- **Calls:** `estimateTokens()`, `injectedRuleRefs.push()`, `lines.push()`
- **Called by:** `formatClosurePassagesWithRefs`

### `buildInterpretationPlanFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:694`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `trail`: `readonly ExpansionTrailEntry[]`
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `{ steps: { label: string; ruleRefs: string[] }[] }`
- **Calls:** `checksFrom()`, `emitChecksAfter()`, `emittedChecks.add()`, `emittedChecks.has()`, `fromRef.toLowerCase()`, `n.ruleRef.toLowerCase()`, `present.get()`, `present.has()`, `push()`, `ref.toLowerCase()`, `ruleSet.map()`, `seed.toLowerCase()`, `seenRefs.add()`, `seenRefs.has()`, `steps.push()`, `t.from.toLowerCase()`, `t.to.toLowerCase()`, `trail
    .filter((t) => !t.skipped && t.type !== 'REQUIRES_CHECK')
    .slice()`, `trail
    .filter((t) => !t.skipped && t.type !== 'REQUIRES_CHECK')
    .slice()
    .sort()`, `trail
    .filter()`, `trail.filter()`, `uniqueRefs()`
- **Called by:** `buildFallbackInterpretationPlan`

### `push`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:707`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `label`: `string`
  - `ref`: `string`
- **Returns:** `boolean`
- **Calls:** `present.get()`, `present.has()`, `ref.toLowerCase()`, `seenRefs.add()`, `seenRefs.has()`, `steps.push()`
- **Called by:** `expandRulesClosure`, `pickSectionChildren`, `collectRequiresCheckTargets`, `uniqueRefs`, `formatClosurePassagesWithRefs`, `append`, `buildInterpretationPlanFromTrail`, `push`, `emitChecksAfter`

### `checksFrom`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:720`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `fromRef`: `string`
- **Returns:** `ExpansionTrailEntry[]`
- **Calls:** `fromRef.toLowerCase()`, `t.from.toLowerCase()`, `trail.filter()`
- **Called by:** `buildInterpretationPlanFromTrail`, `emitChecksAfter`

### `emitChecksAfter`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:728`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `fromRef`: `string`
- **Returns:** `void`
- **Calls:** `checksFrom()`, `emittedChecks.add()`, `emittedChecks.has()`, `push()`, `t.from.toLowerCase()`, `t.to.toLowerCase()`
- **Called by:** `buildInterpretationPlanFromTrail`

### `buildFallbackInterpretationPlan`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:785`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
  - `edges`: `readonly RulesGraphEdge[]` — (optional) default=[]
  - `trail`: `readonly ExpansionTrailEntry[]` — (optional) default=[]
- **Returns:** `{ steps: { label: string; ruleRefs: string[] }[] }`
- **Calls:** `buildInterpretationPlanFromTrail()`, `edges
    .filter((e) => e.type === 'REQUIRES_CHECK')
    .map()`, `edges
    .filter()`
- **Called by:** see module reverse index / flow diagrams
