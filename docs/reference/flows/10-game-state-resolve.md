# Flow 10 — Situational GameState build + Rules Engine resolve

```mermaid
flowchart TD
  research[research_tools]
  facts[fact_ledger_provenance]
  build[game_state_build]
  gate{structural_canResolve}
  hyp[hypothesis_overlay_copy]
  engine[rules_engine_combat_sba]
  trail[ResolutionTrail]
  validate[trail_validate]
  explainPath[RAG_expand_auditor_explanation]
  narrate[llm_explain]
  research --> facts --> build --> gate
  gate -->|no_decisive_hyp| clarify[clarify]
  gate -->|decisive_hypothesis| hyp --> engine
  gate -->|yes| engine --> trail --> validate
  hyp --> trail
  validate -->|inconsistent| clarify
  validate -->|ok| explainPath --> narrate
```

## Answer integrity (post-trail)

Gap closed by `core/engine/answer-integrity`:

| Before | After |
|--------|--------|
| `trailBlock` listed kind/summary/refs only (no mutations) | `buildNarrativeFromTrail` + deterministic chronology from mutations |
| LLM `answer` field rebuilt the full combat sequence | Chronology is template-rendered and shown first; LLM optional `{ explanation, citations, limitations }` only |
| No check that prose matches trail events | `validateExplanationAgainstTrail` rejects inventing damage / denying steps |
| Single `regime` blurred mechanics vs docs | `ProcessingResult.resolution` vs `generation` vs `explanation` vs `output.finalAnswerSource`; spans use `explanationRegime` + `resolutionStatus` (no ambiguous Answer `regime` when engine answered) |

## Authority boundary

| Signal | Meaning |
|--------|---------|
| `resolutionStatus` / trail `outcome` | Mechanical result (`answered`, …) |
| `explanationCoverage` / `turnCoverageRegime` | Documentary pin/auditor coverage for **explanation only** |
| `engineAnswered` | `outcome === 'answered'` **and** `trailValidation.ok` |

When `engineAnswered`: pin overflow → explanation partial in `missingInfo`/`limits` — mechanical verdict may stay **Confirmed**; **never** `Insufficient` and never “MUST emit Insufficient” in the system prompt. Hypothesis Overlay alone still forces Conditional. Authoritative trail block replaces operational interpretation-plan Apply steps. Prefer / **replace** `turnRequiredChecks` with `trail.citedRuleRefs` as prompt pins (no catalog siblings like unused `704.5f`).

Structural `canResolve` (decisive `unknownSlots` such as `combat_roles`) has authority over classify assumptions. Classify `assumptions` are **hypotheses** (`assumptionsRole: hypothesis`); they enter the Hypothesis Overlay / ambiguity — **not** GameState as facts.

## Hypothesis Overlay

Vague “enfrentando” keeps canonical `combat == null` / `canResolve false`. A decisive combat-roles hypothesis (1st creature attacks, 2nd blocks) is applied via `applyOverlay` onto a **copy** only. Orchestrator may `resolveSituational(copy)` → Conditional answer with assumption text; trace keeps canonical GS without an affirmed combat map.

## Separation of concerns

| Layer | Role |
|-------|------|
| Fact ledger | known / inferred / unknown with provenance |
| Hypothesis Overlay | Conditional sim assumptions on a clone |
| GameState | Canonical snapshot (no execution) |
| Rules Engine (`core/engine`) | Deterministic combat + native SBA (`704.3`) + priority stub (`510.3`) |
| RAG / graph / `requires_check` | Explanation citation aids only — **not** execution |
| Trail validator | Blocks Confirmed narration that contradicts the simulation |

## Build

- Anonymous N/N = abstract creatures (not assumed tokens).
- Keywords from local P/T windows + scoped `keywordPhrases`: a phrase merges onto an anon only if that anon’s extract window mentions it (EN/PT aliases). No global broadcast onto every object.
- Explicit attack/block language → `CombatAttacker` with `wasBlocked`, `declaredBlockerIds`, `currentBlockerIds`; fact `combat.roles` is `known` / `source: user` (mention-order is binding only — not an assumption).
- Vague “enfrentando” → `unknownSlots` / no invented blockers on the canonical GS (Hypothesis Overlay may still assume roles on a copy).
- Trace `game_state_build.detail` includes `facts` + `combat`.

## Resolve gate

When simulation expected without a plausible overlay: `insufficient_state` / `no_resolution` / failed trail validate → clarify. Pure rule Q&A with empty board continues on CR explanation path.

## Combat damage sequence (trail)

1. TBA combat damage (`damage_dealt` includes `objectDamageAfter`); dealers filtered by first/double strike per step (`eligibleCombatDamageDealers`); cites `702.7b` (and `702.4b` when double strike is present) alongside `510.*`
2. SBA loop (`704.3`) / zone_change destroy
3. Priority window stub (`kind: 'priority'`, `510.3`, players pass — no instants yet)
4. Advance to next step / second damage TBA

`validateResolutionTrail` also checks dealer eligibility vs **initial** keywords: first-strike step dealers must have first/double strike; after a FS step, normal combat-damage dealers must not be first-strike-only.

`game_state_resolve.detail.finalObjects` = `{ objectId, zone, damageMarked }[]` from `trail.finalState`.

## SBA trail mutations

Lethal / zero-toughness / zero-loyalty SBAs record `mutation.type: 'zone_change'` with `from: 'battlefield'`, `to: 'graveyard'`, `event: 'OBJECT_DESTROYED'`. After SBAs, `syncCombatBlockers` keeps `wasBlocked` sticky and clears `currentBlockerIds` when the blocker is in the GY.

## Aceite (vertical combate)

Blocked 2/2 vs 1/1 double strike: creature↔creature damage; `704.5g` zone_change destroy; priority `510.3`; second step **occurs** with 0 assignments (not “step skipped”); `wasBlocked` true + empty `currentBlockerIds`; trail cites `510.1*`, `510.2`, `510.3`, `509.1h`, `702.4b`, `702.7b`, `704.3`, `704.5g`; finalObjects shows attacker BF/`damageMarked: 1`, blocker GY.

FS 1/1 vs DT 1/1 (PT or EN): attribution keeps FS on attacker / DT on blocker; first-strike TBA dealers = attacker only; blocker GY after SBA; attacker BF with 0 marked damage; trail cites `702.7b`.

### Flow Trace checklist (FS×DT)

1. `game_state_build.detail.facts` — `obj.anon_0.kw.First strike` + `obj.anon_1.kw.Deathtouch` only (no cartesian broadcast).
2. TBA `first_strike_damage` — `dealers` = attacker only; `ruleRefs` include `702.7b`.
3. Final objects — blocker GY, attacker BF.
4. `ambiguity.detail.assumptions` / Known assumptions — no invented `haste`; aligned with glossary `first strike` / `deathtouch` after reconcile.

Integrity regression (`answer-integrity/double-strike-integrity.spec.ts`): gloss claiming both creatures deal damage in the second step is **rejected**; chronology remains authoritative.
