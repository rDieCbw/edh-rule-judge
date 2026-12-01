/**
 * End-to-end situational path: board extract → resolve for double-strike combat.
 * Engine proof — no LLM.
 */
import { validateResolutionTrail } from '../engine';
import { buildGameStateFromBoardExtract } from './board-extract';
import { canResolveGameState } from './can-resolve';
import { resolveSituational } from './resolver/resolve-situational';

const EXPLICIT_COMBAT =
  'Player A attacks with a 2/2 creature with double strike. Player B blocks with a 1/1 creature with double strike. Neither has other abilities. Neither has damage marked. What happens?';

const EXPLICIT_COMBAT_PT =
  'Uma criatura 2/2 com golpe duplo está atacando. Uma criatura 1/1 com golpe duplo está bloqueando. Nenhuma das duas possui outras habilidades, não há efeitos adicionais e nenhuma delas possui dano marcado. O que acontece?';

describe('combat pipeline regression (trace remediation)', () => {
  it('builds objects and resolves lethal SBA + second step with no player damage', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'A 2/2 with double strike is attacking and blocked by a 1/1 with double strike. What happens?',
      questionKind: 'state_resolution',
      keywordPhrases: ['Double strike'],
    });
    expect(built.validationOk).toBe(true);
    expect(built.state.objects.length).toBe(2);
    expect(built.state.combat?.attackers[0]?.blockers.length).toBe(1);

    const lifeBefore = built.state.players.find((p) => p.id === 'p1')!.life;
    const trail = resolveSituational(built.state);
    expect(trail.outcome).toBe('answered');
    expect(trail.citedRuleRefs).toContain('510.2');
    expect(trail.citedRuleRefs).toContain('704.5g');

    const blocker = trail.finalState.objects.find(
      (o) => o.objectId === built.state.combat!.attackers[0].blockers[0],
    );
    expect(blocker?.zone).toBe('graveyard');

    const attacker = trail.finalState.objects.find(
      (o) => o.objectId === built.state.combat!.attackers[0].attackerId,
    );
    expect(attacker?.zone).toBe('battlefield');
    expect(attacker?.damageMarked).toBeGreaterThanOrEqual(1);

    expect(trail.finalState.players.find((p) => p.id === 'p1')!.life).toBe(
      lifeBefore,
    );
  });

  it('resolves fully explicit Player A/B double-strike combat without LLM', () => {
    const built = buildGameStateFromBoardExtract({
      message: EXPLICIT_COMBAT,
      questionKind: 'state_resolution',
      keywordPhrases: ['Double strike'],
    });
    expect(built.validationOk).toBe(true);
    expect(built.state.objects.length).toBe(2);
    expect(built.state.combat?.attackers[0]?.wasBlocked).toBe(true);
    expect(built.state.combat?.attackers[0]?.declaredBlockerIds.length).toBe(1);
    for (const o of built.state.objects) {
      expect(
        (o.card.keywords ?? []).some((k) =>
          k.toLowerCase().includes('double'),
        ),
      ).toBe(true);
    }

    const lifeBefore = built.state.players.find((p) => p.id === 'p1')!.life;
    const attackerId = built.state.combat!.attackers[0].attackerId;
    const blockerId = built.state.combat!.attackers[0].declaredBlockerIds[0];

    const trail = resolveSituational(built.state);
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(built.state, trail).ok).toBe(true);

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        Array.isArray(
          (s.mutation as { damageEvents?: unknown })?.damageEvents,
        ),
    );
    expect(firstTba).toBeTruthy();
    const events = (
      firstTba!.mutation as {
        damageEvents: Array<{ from: string; to: string; amount: number }>;
      }
    ).damageEvents;
    expect(
      events.some(
        (e) => e.from === attackerId && e.to === blockerId && e.amount === 2,
      ),
    ).toBe(true);
    expect(
      events.some(
        (e) => e.from === blockerId && e.to === attackerId && e.amount === 1,
      ),
    ).toBe(true);

    expect(trail.citedRuleRefs).toContain('704.5g');
    expect(trail.citedRuleRefs).toContain('704.3');
    expect(trail.citedRuleRefs).toContain('510.3');
    expect(trail.steps.some((s) => s.kind === 'priority')).toBe(true);
    const firstDamage = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        (s.mutation as { objectDamageAfter?: unknown })?.objectDamageAfter,
    );
    expect(
      (
        firstDamage?.mutation as {
          objectDamageAfter: Array<{ objectId: string; damageMarked: number }>;
        }
      ).objectDamageAfter.length,
    ).toBeGreaterThan(0);
    const lethalSba = trail.steps.find(
      (s) => s.kind === 'sba' && s.ruleRefs.includes('704.5g'),
    );
    expect(lethalSba).toBeTruthy();
    const lethalMutation = lethalSba!.mutation as {
      type: string;
      from?: string;
      to?: string;
      event?: string;
      objectId?: string;
    };
    expect(lethalMutation.type).toBe('zone_change');
    expect(lethalMutation.from).toBe('battlefield');
    expect(lethalMutation.to).toBe('graveyard');
    expect(lethalMutation.event).toBe('OBJECT_DESTROYED');
    expect(lethalMutation.objectId).toBe(blockerId);

    const blocker = trail.finalState.objects.find((o) => o.objectId === blockerId);
    expect(blocker?.zone).toBe('graveyard');
    const attacker = trail.finalState.objects.find(
      (o) => o.objectId === attackerId,
    );
    expect(attacker?.zone).toBe('battlefield');
    expect(attacker?.damageMarked).toBeGreaterThanOrEqual(1);

    // Sticky wasBlocked after blocker leaves; currentBlockerIds cleared.
    const finalAtk = trail.finalState.combat?.attackers[0];
    expect(finalAtk?.wasBlocked).toBe(true);
    expect(finalAtk?.currentBlockerIds ?? []).toEqual([]);
    expect(finalAtk?.declaredBlockerIds).toContain(blockerId);

    // Second combat damage step: blocked, no trample → no player damage.
    expect(trail.finalState.players.find((p) => p.id === 'p1')!.life).toBe(
      lifeBefore,
    );
    const playerHits = trail.steps
      .filter((s) => s.kind === 'tba')
      .flatMap((s) => {
        const m = s.mutation as {
          damageEvents?: Array<{ to: string; amount: number }>;
        };
        return m.damageEvents ?? [];
      })
      .filter((e) => e.to === 'p1');
    expect(playerHits.reduce((sum, e) => sum + e.amount, 0)).toBe(0);
  });

  it('FS 1/1 vs DT 1/1: only attacker deals first strike; blocker dies; attacker lives', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'Estou atacando com uma criatura 1/1 com iniciativa e meu oponente está bloqueando com um 1/1 deathtouch, como o combate vai ser resolvido?',
      questionKind: 'state_resolution',
      keywordPhrases: ['iniciativa', 'deathtouch'],
    });
    expect(built.validationOk).toBe(true);
    expect(canResolveGameState(built.state).canResolve).toBe(true);

    const atk = built.state.objects.find((o) => o.objectId === 'anon_0')!;
    const blk = built.state.objects.find((o) => o.objectId === 'anon_1')!;
    expect(atk.card.keywords).toEqual(['First strike']);
    expect(blk.card.keywords).toEqual(['Deathtouch']);

    const attackerId = built.state.combat!.attackers[0].attackerId;
    const blockerId = built.state.combat!.attackers[0].declaredBlockerIds[0];
    const trail = resolveSituational(built.state);
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(built.state, trail).ok).toBe(true);
    expect(trail.citedRuleRefs).toContain('702.7b');

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        Array.isArray(
          (s.mutation as { damageEvents?: unknown })?.damageEvents,
        ),
    );
    expect(firstTba?.ruleRefs).toContain('702.7b');
    expect((firstTba!.mutation as { dealers: string[] }).dealers).toEqual([
      attackerId,
    ]);
    expect(
      trail.finalState.objects.find((o) => o.objectId === blockerId)?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === attackerId)?.zone,
    ).toBe('battlefield');
    expect(
      trail.finalState.objects.find((o) => o.objectId === attackerId)
        ?.damageMarked,
    ).toBe(0);
  });

  it('FS 1/1 vs plain 1/1: same survival outcome without deathtouch', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'A 1/1 with first strike is attacking. A 1/1 with no abilities is blocking. What happens?',
      questionKind: 'state_resolution',
      keywordPhrases: ['First strike'],
    });
    expect(built.validationOk).toBe(true);
    const attackerId = built.state.combat!.attackers[0].attackerId;
    const blockerId = built.state.combat!.attackers[0].declaredBlockerIds[0];
    const trail = resolveSituational(built.state);
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(built.state, trail).ok).toBe(true);
    expect(trail.citedRuleRefs).toContain('702.7b');
    expect(
      trail.finalState.objects.find((o) => o.objectId === blockerId)?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === attackerId)?.zone,
    ).toBe('battlefield');
  });

  it('resolves explicit Portuguese attacking/blocking double-strike combat', () => {
    const built = buildGameStateFromBoardExtract({
      message: EXPLICIT_COMBAT_PT,
      questionKind: 'state_resolution',
      keywordPhrases: ['golpe duplo'],
    });
    expect(canResolveGameState(built.state).canResolve).toBe(true);
    expect(built.state.combat?.attackers[0]?.wasBlocked).toBe(true);
    expect(built.state.combat?.attackers[0]?.declaredBlockerIds.length).toBe(1);
    for (const o of built.state.objects) {
      expect(
        (o.card.keywords ?? []).some((k) =>
          k.toLowerCase().includes('double'),
        ),
      ).toBe(true);
      const kw = built.factLedger.facts.find(
        (f) => f.field === `objects.${o.objectId}.keywords`,
      );
      expect(kw?.source).toBe('user');
      expect(kw?.canonicalization?.source).toBe('glossary');
    }

    const lifeBefore = built.state.players.find((p) => p.id === 'p1')!.life;
    const attackerId = built.state.combat!.attackers[0].attackerId;
    const blockerId = built.state.combat!.attackers[0].declaredBlockerIds[0];
    const trail = resolveSituational(built.state);
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(built.state, trail).ok).toBe(true);

    const firstTba = trail.steps.find(
      (s) =>
        s.kind === 'tba' &&
        s.summary.includes('first_strike_damage') &&
        Array.isArray(
          (s.mutation as { damageEvents?: unknown })?.damageEvents,
        ),
    );
    const events = (
      firstTba!.mutation as {
        damageEvents: Array<{ from: string; to: string; amount: number }>;
      }
    ).damageEvents;
    expect(
      events.some(
        (e) => e.from === attackerId && e.to === blockerId && e.amount === 2,
      ),
    ).toBe(true);
    expect(
      events.some(
        (e) => e.from === blockerId && e.to === attackerId && e.amount === 1,
      ),
    ).toBe(true);
    expect(trail.citedRuleRefs).toContain('704.5g');
    expect(trail.citedRuleRefs).toContain('704.3');
    expect(
      trail.finalState.objects.find((o) => o.objectId === blockerId)?.zone,
    ).toBe('graveyard');
    expect(
      trail.finalState.objects.find((o) => o.objectId === attackerId)
        ?.damageMarked,
    ).toBeGreaterThanOrEqual(1);
    expect(trail.finalState.players.find((p) => p.id === 'p1')!.life).toBe(
      lifeBefore,
    );
    const ptAtk = trail.finalState.combat?.attackers[0];
    expect(ptAtk?.wasBlocked).toBe(true);
    expect(ptAtk?.currentBlockerIds ?? []).toEqual([]);
    expect(
      trail.steps.some(
        (s) =>
          s.kind === 'sba' &&
          (s.mutation as { type?: string; event?: string })?.type ===
            'zone_change' &&
          (s.mutation as { event?: string })?.event === 'OBJECT_DESTROYED',
      ),
    ).toBe(true);
  });
});
