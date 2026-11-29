# 11 — Game-state engine notes (Forge / XMage design reference)

**Status:** design reference for the situational `GameState` snapshot + resolver.  
**Clones (gitignored):** `research/mtg-engines/forge`, `research/mtg-engines/mage`.  
**Licenses:** Forge GPL-3.0 (concepts only — do not copy code); XMage MIT (still prefer concepts over vendoring).

This document is the Phase 0 checklist for [`frontend/src/app/core/game-state/`](../../frontend/src/app/core/game-state/). It is **not** a plan to embed Forge/XMage.

## Two graphs (do not conflate)

| Graph | Artifact | Role |
|-------|----------|------|
| CR document graph | `graph.json` + expand/auditor | Rule text closure / citations |
| Game state machine | `GameState` JSON + situational resolver | Snapshot → deterministic transitions |

## Snapshot field checklist (canonical vs derived)

Fields below must appear in our schema (empty/default allowed). Derived characteristics are recomputed by the resolver when continuous effects are in the supported subset.

### Turn / priority / global

| Field | Forge | XMage | Our schema |
|-------|-------|-------|------------|
| turn number | `GameState.turn` / `PhaseHandler` | `turnNum` | `turn.turnNumber` |
| active player | `tChangePlayer` / phase handler | `activePlayerId` | `turn.activePlayerId` |
| priority player | phase handler | `priorityPlayerId` | `turn.priorityPlayerId` |
| phase / step | `PhaseType` (UNTAP…CLEANUP) | `PhaseStep` | `turn.phase`, `turn.step` |
| monarch / initiative | `Game.monarch`, `initiative` | `monarchId`, `initiativeId` | `turn.monarchId`, `turn.initiativeId` |
| day/night | `Game.daytime` | `hasDayNight`, `isDaytime` | `turn.dayNight` |
| extra turn | — | `extraTurnId` | `turn.extraTurn` |
| reverse turn order | `Direction` | `reverseTurnOrder` | `turn.reverseTurnOrder` |

### Players

| Field | Forge puzzle / Player | XMage | Our schema |
|-------|----------------------|-------|------------|
| life | `life` | player life | `players[].life` |
| poison / counters | `counters` | counters | `players[].poison`, `players[].counters` |
| mana pool | `manapool`, `persistentmana` | mana pool | `players[].manaPool` |
| lands played | `landsplayed` | landsPlayed | `players[].landsPlayed` |
| commander damage | player maps | player maps | `players[].commanderDamage[]` |
| zones membership | per-zone card lists | hand/library/gy on player; BF/exile shared | `players[].zones.*` → objectIds |

### Zones (membership)

Forge `ZoneType` / XMage `Zone`: Hand, Library, Battlefield, Graveyard, Exile, Stack, Command, Sideboard (+ format extras).  
Our schema always exposes the core set; empty lists are defaults (not `unknownSlots`).

### Objects (cards / permanents / tokens)

| Field | Engines | Our schema |
|-------|---------|------------|
| stable id | card id / UUID | `objectId` |
| zone-change counter | LKI / ZCC | `zoneChangeCounter` |
| Scryfall / oracle | paper card / set info | `card.scryfallId`, `card.oracleText`, types, keywords, mana, P/T printed |
| controller / owner | yes | `controllerId`, `ownerId` |
| zone | yes | `zone` |
| tapped / flipped / faceDown / phasedOut | battlefield flags | status flags |
| damage marked | `|Damage:` / permanent damage | `damageMarked` |
| counters | yes | `counters[]` |
| attachments | attach maps | `attachedTo`, `attachments[]` |
| chosen colors/types/names | Forge chosen* | `choices` |
| summoning sickness | Forge flag | `summoningSickness` |

### Stack / combat / effects

| Field | Engines | Our schema |
|-------|---------|------------|
| stack LIFO | `MagicStack` / `SpellStack` | `stack[]` |
| combat attackers→blockers | `Combat` | `combat` |
| pending triggers | TriggerHandler / `triggered` | `pendingTriggers[]` |
| continuous effect registrations | StaticEffects / ContinuousEffects | `continuousEffects[]` (canonical registrations; derived chars separate) |

### Meta (situational judge)

| Field | Role |
|-------|------|
| `questionGoal` | What to resolve |
| `assumptions[]` | Safe declared defaults |
| `unknownSlots[]` | Decision-bifurcating gaps → ambiguity consumer |

## Resolver loop (subset)

Inspired by both engines; not a full rules port. **Generic** — no named keyword scenarios.

1. Pre-scan guards (`pendingTriggers`, unsupported continuous/stack effects) → `unsupported_effect`
2. Reject if material `unknownSlots` remain → `insufficient_state`
3. **Turn-based actions** for current step — v0: CR **510.2** combat damage (eligibility from object ability **data** + step id; blocked without trample → 0 damage to defending player)
4. SBA loop (704.5 subset) to quiescence — lethal damage cites **704.5g** (catalog `lethal_damage`; toughness ≤0 is **704.5f** / `toughness_zero`)
5. Resolve stack top when present (typed effect handlers)
6. Pending triggers in v0 → `unsupported_effect` (never silent ignore)
7. Advance step; repeat (second combat damage step after SBA when double strike / first strike schedule requires it)
8. Outcomes: `answered` | `insufficient_state` | `unsupported_effect` | `no_resolution`

Trail `ruleRefs` are citation SoT for narration (CR graph = integrity, not filter). Orchestrator gates narration when simulation was expected and outcome is `no_resolution` / `insufficient_state`.

### Combat damage steps (Forge / XMage)

Forge `PhaseType.COMBAT_FIRST_STRIKE_DAMAGE` / `COMBAT_DAMAGE`; XMage `FIRST_COMBAT_DAMAGE` / `COMBAT_DAMAGE`. Our schema uses `first_strike_damage` | `combat_damage`. Which creatures deal damage in each step is derived from abilities listed on the permanent (oracle/keywords), not from product hardcoding.

## Defaults vs ambiguity (product rule)

Most unmentioned state is **implicit default** (empty zones, no combat, poison 0). Only slots that **change the verdict** become `unknownSlots` and feed the existing `ambiguity` stage.
