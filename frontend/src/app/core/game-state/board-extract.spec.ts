import {
  buildGameStateFromBoardExtract,
  extractAnonymousCreatures,
} from './board-extract';

describe('board-extract', () => {
  it('parses anonymous N/N creatures and nearby abilities', () => {
    const found = extractAnonymousCreatures(
      'Uma 2/2 com golpe duplo atacando e uma 1/1 com golpe duplo bloqueando',
    );
    expect(found.length).toBeGreaterThanOrEqual(2);
    expect(found[0].power).toBe('2');
    expect(found[1].toughness).toBe('1');
  });

  it('rejects state_resolution with zero objects', () => {
    const built = buildGameStateFromBoardExtract({
      message: 'O que acontece no combate?',
      questionKind: 'state_resolution',
    });
    expect(built.state.objects.length).toBe(0);
    expect(built.validationOk).toBe(false);
    expect(built.state.meta.unknownSlots.some((s) => s.id === 'creature_identities')).toBe(
      true,
    );
  });

  it('builds combat map for state_resolution with two creatures', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        '2/2 with double strike attacking, blocked by 1/1 with double strike — what happens?',
      questionKind: 'state_resolution',
      keywordPhrases: ['Double strike'],
    });
    expect(built.validationOk).toBe(true);
    expect(built.state.objects.length).toBe(2);
    expect(built.state.combat?.attackers.length).toBe(1);
    expect(built.state.combat?.attackers[0].wasBlocked).toBe(true);
    expect(built.state.combat?.attackers[0].declaredBlockerIds.length).toBe(1);
    expect(built.state.meta.questionGoal.kind).toBe('combat_result');
    expect(built.state.turn.step).toBe('first_strike_damage');
    expect(built.factLedger.facts.some((f) => f.field.includes('power'))).toBe(
      true,
    );
    const roles = built.factLedger.facts.find((f) => f.id === 'combat.roles');
    expect(roles?.status).toBe('known');
    expect(roles?.source).toBe('user');
    expect(
      built.state.meta.assumptions.some((a) =>
        a.toLowerCase().includes('first mentioned'),
      ),
    ).toBe(false);
  });

  it('does not invent blockers for vague enfrentando phrasing', () => {
    const built = buildGameStateFromBoardExtract({
      message: 'Uma 2/2 e uma 1/1 com golpe duplo se enfrentando em combate. O que acontece?',
      questionKind: 'state_resolution',
      keywordPhrases: ['Double strike'],
    });
    expect(built.state.objects.length).toBe(2);
    expect(built.state.combat).toBeNull();
    expect(
      built.state.meta.unknownSlots.some((s) => s.id === 'combat_roles'),
    ).toBe(true);
  });

  it('records Double strike per object with user provenance + glossary canonicalization', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'Uma 2/2 com golpe duplo atacando, bloqueada por uma 1/1 com golpe duplo',
      questionKind: 'state_resolution',
      keywordPhrases: ['golpe duplo'],
    });
    expect(built.state.objects.length).toBe(2);
    for (const o of built.state.objects) {
      expect(
        (o.card.keywords ?? []).some((k) =>
          k.toLowerCase().includes('double'),
        ),
      ).toBe(true);
      const kwFacts = built.factLedger.facts.filter(
        (f) => f.field === `objects.${o.objectId}.keywords`,
      );
      expect(kwFacts.length).toBe(1);
      expect(kwFacts[0].source).toBe('user');
      expect(kwFacts[0].value).toBe('Double strike');
      expect(kwFacts[0].canonicalization?.source).toBe('glossary');
      expect(kwFacts[0].canonicalization?.englishCanonical).toBe(
        'Double strike',
      );
      expect(kwFacts[0].canonicalization?.ruleId).toBe('702.4');
    }
    expect(
      built.factLedger.facts.some((f) => f.field === 'keywords.global'),
    ).toBe(false);
    expect(
      built.state.meta.assumptions.some((a) =>
        a.toLowerCase().includes('unmentioned zones'),
      ),
    ).toBe(false);
  });

  it('builds combat map when classify fell back to rule_interpretation but roles are explicit', () => {
    const built = buildGameStateFromBoardExtract({
      message:
        'Jogador A está atacando com uma criatura 2/2 com golpe duplo. Jogador B está bloqueando com uma criatura 1/1 com golpe duplo. Nenhuma das duas possui outras habilidades, nenhuma possui dano marcado e não existem efeitos adicionais modificando o combate. O que acontece durante os dois passos de dano de combate?',
      questionKind: 'rule_interpretation',
      keywordPhrases: [],
    });
    expect(built.state.meta.questionGoal.kind).toBe('combat_result');
    expect(built.state.combat).not.toBeNull();
    expect(built.state.combat?.attackers[0]?.wasBlocked).toBe(true);
    expect(built.state.combat?.attackers[0]?.declaredBlockerIds.length).toBe(1);
    expect(built.state.objects.length).toBe(2);
  });

  it('attributes first strike and deathtouch to their own creatures (PT + entity phrases)', () => {
    const message =
      'Estou atacando com uma criatura 1/1 com iniciativa e meu oponente está bloqueando com um 1/1 deathtouch, como o combate vai ser resolvido?';
    const found = extractAnonymousCreatures(message);
    expect(found.length).toBe(2);
    expect(found[0]!.keywords).toContain('First strike');
    expect(found[0]!.keywords).not.toContain('Deathtouch');
    expect(found[1]!.keywords).toContain('Deathtouch');
    expect(found[1]!.keywords).not.toContain('First strike');

    const built = buildGameStateFromBoardExtract({
      message,
      questionKind: 'state_resolution',
      // Entity extract often lists both phrases without ownership — must not broadcast.
      keywordPhrases: ['iniciativa', 'deathtouch'],
    });
    const atk = built.state.objects.find((o) => o.objectId === 'anon_0')!;
    const blk = built.state.objects.find((o) => o.objectId === 'anon_1')!;
    expect(atk.card.keywords).toEqual(['First strike']);
    expect(blk.card.keywords).toEqual(['Deathtouch']);
    expect(
      built.factLedger.facts.some(
        (f) => f.id === 'obj.anon_0.kw.First strike' && f.status === 'known',
      ),
    ).toBe(true);
    expect(
      built.factLedger.facts.some((f) => f.id === 'obj.anon_0.kw.Deathtouch'),
    ).toBe(false);
    expect(
      built.factLedger.facts.some(
        (f) => f.id === 'obj.anon_1.kw.Deathtouch' && f.status === 'known',
      ),
    ).toBe(true);
    expect(
      built.factLedger.facts.some((f) => f.id === 'obj.anon_1.kw.First strike'),
    ).toBe(false);
  });
});
