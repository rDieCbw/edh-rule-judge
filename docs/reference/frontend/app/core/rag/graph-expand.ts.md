# `frontend/src/app/core/rag/graph-expand.ts`

Generated API reference. Symbols: **35**.

## Reverse call index (same-file)

- `add` ← `buildPhasedInterpretationPlanFromTrail`, `checksFrom`, `collectRequiresCheckTargets`, `expandRulesClosure`, `partitionRuleTiers`, `pushPhase`, `refsFrom`, `uniqueRefs`
- `append` ← `formatClosurePassagesWithRefs`
- `Boolean` ← `expandRulesClosure`
- `buildHintTokens` ← `buildHintTokenSet`, `expandRulesClosure`
- `buildPhasedInterpretationPlanFromTrail` ← `buildFallbackInterpretationPlan`, `buildInterpretationPlanFromTrail`
- `canon` ← `buildPhasedInterpretationPlanFromTrail`, `checksFrom`, `refsFrom`
- `ceil` ← `estimateTokens`
- `checksFrom` ← `buildPhasedInterpretationPlanFromTrail`
- `classifyGranularity` ← `expandRulesClosure`, `shouldFollowEdge`
- `entries` ← `partitionRuleTiers`
- `estimateTokens` ← `append`, `expandRulesClosure`, `formatClosurePassagesWithRefs`
- `filter` ← `buildFallbackInterpretationPlan`, `buildHintTokens`, `buildPhasedInterpretationPlanFromTrail`, `expandRulesClosure`
- `find` ← `buildPhasedInterpretationPlanFromTrail`
- `flatMap` ← `flattenPhases`
- `flattenPhases` ← `buildPhasedInterpretationPlanFromTrail`
- `formatClosurePassagesWithRefs` ← `formatClosurePassages`
- `get` ← `buildPhasedInterpretationPlanFromTrail`, `canon`, `expandRulesClosure`, `partitionRuleTiers`, `reachOf`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`
- `has` ← `buildPhasedInterpretationPlanFromTrail`, `checksFrom`, `collectRequiresCheckTargets`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `pushPhase`, `rank`, `refsFrom`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`, `tokenOverlap`, `uniqueRefs`, `wouldFollowEdge`
- `indexOf` ← `expandRulesClosure`
- `inferNodeKind` ← `shouldFollowEdge`
- `join` ← `buildHintTokens`, `formatClosurePassagesWithRefs`
- `keys` ← `partitionRuleTiers`
- `localeCompare` ← `sortNodesByRelevance`
- `map` ← `buildFallbackInterpretationPlan`, `buildPhasedInterpretationPlanFromTrail`, `collectRequiresCheckTargets`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `sortNodesByRelevance`
- `match` ← `buildHintTokens`, `tokenOverlap`
- `max` ← `estimateTokens`, `expandRulesClosure`, `pickSectionChildren`
- `pickSectionChildren` ← `expandRulesClosure`
- `push` ← `append`, `buildPhasedInterpretationPlanFromTrail`, `checksFrom`, `collectRequiresCheckTargets`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `pickSectionChildren`, `pushPhase`, `refsFrom`, `uniqueRefs`
- `pushPhase` ← `buildPhasedInterpretationPlanFromTrail`
- `rank` ← `sortNodesByRelevance`
- `reachOf` ← `scoreNodesForAuditorPrune`
- `reduce` ← `expandRulesClosure`
- `refsFrom` ← `buildPhasedInterpretationPlanFromTrail`
- `replace` ← `pickSectionChildren`
- `room` ← `buildPhasedInterpretationPlanFromTrail`, `pushPhase`
- `set` ← `buildPhasedInterpretationPlanFromTrail`, `expandRulesClosure`
- `shift` ← `expandRulesClosure`
- `shouldFollowEdge` ← `expandRulesClosure`, `wouldFollowEdge`
- `slice` ← `buildPhasedInterpretationPlanFromTrail`, `expandRulesClosure`, `pickSectionChildren`
- `some` ← `buildPhasedInterpretationPlanFromTrail`, `partitionRuleTiers`
- `sort` ← `buildPhasedInterpretationPlanFromTrail`, `expandRulesClosure`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `sortNodesByRelevance`
- `sortNodesByRelevance` ← `formatClosurePassagesWithRefs`
- `startsWith` ← `buildPhasedInterpretationPlanFromTrail`, `partitionRuleTiers`, `pickSectionChildren`, `pushPhase`, `scoreNodesForAuditorPrune`
- `String` ← `buildPhasedInterpretationPlanFromTrail`, `pushPhase`
- `suggestsRepeatedApplication` ← `buildPhasedInterpretationPlanFromTrail`
- `test` ← `buildPhasedInterpretationPlanFromTrail`, `classifyGranularity`, `inferNodeKind`, `partitionRuleTiers`, `pickSectionChildren`, `scoreNodesForAuditorPrune`, `suggestsRepeatedApplication`
- `tokenOverlap` ← `pickSectionChildren`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`
- `toLowerCase` ← `buildHintTokens`, `buildPhasedInterpretationPlanFromTrail`, `canon`, `checksFrom`, `collectRequiresCheckTargets`, `expandRulesClosure`, `formatClosurePassagesWithRefs`, `partitionRuleTiers`, `pickSectionChildren`, `pushPhase`, `rank`, `refsFrom`, `scoreNodesForAuditorPrune`, `shouldFollowEdge`, `sortNodesByRelevance`, `suggestsRepeatedApplication`, `tokenOverlap`, `uniqueRefs`
- `trim` ← `classifyGranularity`, `expandRulesClosure`, `inferNodeKind`, `sortNodesByRelevance`, `uniqueRefs`
- `uniqueRefs` ← `buildPhasedInterpretationPlanFromTrail`, `expandRulesClosure`, `partitionRuleTiers`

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
- **Calls:** `/^510\.(1[a-z]?|2|4)$/i.test()`, `Math.max()`, `hintTokens.has()`, `key.startsWith()`, `pref.startsWith()`, `preferred.has()`, `ref.toLowerCase()`, `scored.push()`, `scored.slice()`, `scored.slice(0, Math.max(limit, 5)).map()`, `scored.sort()`, `sectionId.toLowerCase()`, `sectionId.toLowerCase().replace()`, `tokenOverlap()`
- **Called by:** `expandRulesClosure`

### `scoreNodesForAuditorPrune`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:320`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:329`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `ref`: `string`
- **Returns:** `RuleReachKind`
- **Calls:** `reachByRef.get()`
- **Called by:** `scoreNodesForAuditorPrune`

### `collectRequiresCheckTargets`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:373`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:401`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:487`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:501`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `n`: `RulesGraphNode`
- **Returns:** `number`
- **Calls:** `n.ruleRef.toLowerCase()`, `pinSet.has()`, `seedSet.has()`
- **Called by:** `sortNodesByRelevance`

### `buildHintTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:532`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:544`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:558`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `hints`: `GraphExpandHints`
- **Returns:** `Set<string>`
- **Calls:** `buildHintTokens()`
- **Called by:** see module reverse index / flow diagrams

### `classifyGranularity`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:562`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'rule' | 'section'`
- **Calls:** `/^\d{3}$/.test()`, `ruleId.trim()`
- **Called by:** `expandRulesClosure`, `shouldFollowEdge`

### `inferNodeKind`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:566`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `ruleId`: `string`
- **Returns:** `'section' | 'keyword' | 'rule' | 'subrule'`
- **Calls:** `/^702\.\d+[a-z]?$/i.test()`, `/^\d{3}$/.test()`, `/^\d{3}\.\d+$/i.test()`, `/^\d{3}\.\d+[a-z]$/i.test()`, `ruleId.trim()`
- **Called by:** `shouldFollowEdge`

### `estimateTokens`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:586`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `text`: `string`
- **Returns:** `number`
- **Calls:** `Math.ceil()`, `Math.max()`
- **Called by:** `expandRulesClosure`, `formatClosurePassagesWithRefs`, `append`

### `uniqueRefs`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:590`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `refs`: `string[]`
- **Returns:** `string[]`
- **Calls:** `id.toLowerCase()`, `out.push()`, `raw.trim()`, `seen.add()`, `seen.has()`
- **Called by:** `expandRulesClosure`, `partitionRuleTiers`, `buildPhasedInterpretationPlanFromTrail`

### `formatClosurePassages`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:609`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:628`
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
- **File:** `frontend/src/app/core/rag/graph-expand.ts:660`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `node`: `RulesGraphNode`
  - `force`: `boolean`
- **Returns:** `boolean`
- **Calls:** `estimateTokens()`, `injectedRuleRefs.push()`, `lines.push()`
- **Called by:** `formatClosurePassagesWithRefs`

### `PhasedPlanStep`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:707`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{ label: string; ruleRefs: string[] }`
- **Called by:** see module reverse index / flow diagrams

### `PhasedPlanPhase`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:708`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  id: string;
  label: string;
  steps: PhasedPlanStep[];
  note?: string;
}`
- **Called by:** see module reverse index / flow diagrams

### `PhasedInterpretationPlan`
- **Kind:** type-alias
- **File:** `frontend/src/app/core/rag/graph-expand.ts:714`
- **Export:** yes
- **Visibility:** public
- **Returns:** `{
  phases: PhasedPlanPhase[];
  steps: PhasedPlanStep[];
}`
- **Called by:** see module reverse index / flow diagrams

### `suggestsRepeatedApplication`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:723`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `nodeText`: `string`
- **Returns:** `boolean`
- **Calls:** `/\bremaining\b/.test()`, `/\bsteps?\b[\s\S]{0,40}\btwo\b/.test()`, `/\btwice\b/.test()`, `/\btwo\b[\s\S]{0,40}\bsteps?\b/.test()`, `nodeText.toLowerCase()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`

### `flattenPhases`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:740`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `phases`: `PhasedPlanPhase[]`
- **Returns:** `PhasedPlanStep[]`
- **Calls:** `phases.flatMap()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`

### `buildPhasedInterpretationPlanFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:749`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `trail`: `readonly ExpansionTrailEntry[]`
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `PhasedInterpretationPlan`
- **Calls:** `/^510(\.|$)/i.test()`, `String()`, `a.toLowerCase()`, `anchor.toLowerCase()`, `anchors.push()`, `anchors.some()`, `byRef.get()`, `canon()`, `capped.push()`, `checkOwners.add()`, `checkOwners.has()`, `checksFrom()`, `consultRefs.filter()`, `consultRefs.find()`, `flattenPhases()`, `fromRef.toLowerCase()`, `n.ruleRef.toLowerCase()`, `out.push()`, `partOfParent.get()`, `partOfParent.set()`, `partSteps.push()`, `phases.push()`, `present.get()`, `present.has()`, `pushPhase()`, `ref.toLowerCase()`, `refsFrom()`, `room()`, `ruleSet.map()`, `s.label.startsWith()`, `s.toLowerCase()`, `seed.toLowerCase()`, `seedCanon.toLowerCase()`, `seedKeys.has()`, `seedList.map()`, `seen.add()`, `seen.has()`, `seenInPhase.add()`, `seenInPhase.has()`, `suggestsRepeatedApplication()`, `t.from.toLowerCase()`, `t.to.toLowerCase()`, `to.toLowerCase()`, `trail
      .filter((t) => !t.skipped && t.type === 'PART_OF')
      .slice()`, `trail
      .filter((t) => !t.skipped && t.type === 'PART_OF')
      .slice()
      .sort()`, `trail
      .filter()`, `uniqueRefs()`, `uniqueRefs(seeds).filter()`, `usedInEarlierPhase.add()`, `usedInEarlierPhase.has()`
- **Called by:** `buildInterpretationPlanFromTrail`, `buildFallbackInterpretationPlan`

### `room`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:765`
- **Export:** no
- **Visibility:** public
- **Parameters:** *(none)*
- **Returns:** `boolean`
- **Calls:** *(none in body)*
- **Called by:** `buildPhasedInterpretationPlanFromTrail`, `pushPhase`

### `canon`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:767`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `ref`: `string`
- **Returns:** `string | null`
- **Calls:** `present.get()`, `ref.toLowerCase()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`, `checksFrom`, `refsFrom`

### `pushPhase`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:770`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `label`: `string`
  - `steps`: `PhasedPlanStep[]`
  - `note`: `string` — (optional)
  - `opts`: `{ allowRepeatRefs?: boolean }` — (optional) default={}
- **Returns:** `void`
- **Calls:** `String()`, `capped.push()`, `phases.push()`, `ref.toLowerCase()`, `room()`, `s.label.startsWith()`, `seenInPhase.add()`, `seenInPhase.has()`, `usedInEarlierPhase.add()`, `usedInEarlierPhase.has()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`

### `checksFrom`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:819`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `fromRef`: `string`
- **Returns:** `PhasedPlanStep[]`
- **Calls:** `canon()`, `fromRef.toLowerCase()`, `out.push()`, `seen.add()`, `seen.has()`, `t.from.toLowerCase()`, `to.toLowerCase()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`

### `refsFrom`
- **Kind:** const-fn
- **File:** `frontend/src/app/core/rag/graph-expand.ts:843`
- **Export:** no
- **Visibility:** public
- **Parameters:**
  - `fromRef`: `string`
- **Returns:** `PhasedPlanStep[]`
- **Calls:** `canon()`, `fromRef.toLowerCase()`, `out.push()`, `seen.add()`, `seen.has()`, `t.from.toLowerCase()`, `to.toLowerCase()`
- **Called by:** `buildPhasedInterpretationPlanFromTrail`

### `buildInterpretationPlanFromTrail`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:993`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `trail`: `readonly ExpansionTrailEntry[]`
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
- **Returns:** `PhasedInterpretationPlan`
- **Calls:** `buildPhasedInterpretationPlanFromTrail()`
- **Called by:** see module reverse index / flow diagrams

### `buildFallbackInterpretationPlan`
- **Kind:** function
- **File:** `frontend/src/app/core/rag/graph-expand.ts:1001`
- **Export:** yes
- **Visibility:** public
- **Parameters:**
  - `seeds`: `string[]`
  - `ruleSet`: `RulesGraphNode[]`
  - `edges`: `readonly RulesGraphEdge[]` — (optional) default=[]
  - `trail`: `readonly ExpansionTrailEntry[]` — (optional) default=[]
- **Returns:** `PhasedInterpretationPlan`
- **Calls:** `buildPhasedInterpretationPlanFromTrail()`, `edges
    .filter((e) => e.type === 'REQUIRES_CHECK')
    .map()`, `edges
    .filter()`
- **Called by:** see module reverse index / flow diagrams
