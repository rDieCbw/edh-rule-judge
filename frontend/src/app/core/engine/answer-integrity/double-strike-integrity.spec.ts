import { cloneGameState } from '../../game-state/game-state.defaults';
import { compactFinalObjects } from '../../game-state/final-objects';
import { combatDamageTwoStepsFixture } from '../../game-state/fixtures/combat-damage-two-steps';
import { resolveSituational } from '../../game-state/resolver/resolve-situational';
import { validateResolutionTrail } from '../trail-validate';
import { renderChronology } from './chronology-render';
import {
  composeAnswerFromChronologyAndGloss,
  finalizeAuthoritativeCitations,
} from './compose-answer';
import { validateExplanationAgainstTrail } from './event-integrity';
import { buildNarrativeFromTrail } from './narrative-builder';

describe('double-strike answer integrity', () => {
  const trail = resolveSituational(cloneGameState(combatDamageTwoStepsFixture));
  const finalObjects = compactFinalObjects(trail.finalState);
  const bundle = buildNarrativeFromTrail({ trail, finalObjects });

  it('resolves the authoritative combat trail', () => {
    expect(trail.outcome).toBe('answered');
    expect(validateResolutionTrail(combatDamageTwoStepsFixture, trail).ok).toBe(
      true,
    );

    const damageSteps = bundle.steps.filter((s) => s.eventType === 'combat_damage');
    expect(damageSteps.length).toBeGreaterThanOrEqual(2);

    const first = damageSteps[0];
    const firstAssign = first.facts.find((f) => f.type === 'damage_assignments');
    expect(firstAssign?.value).toBe(2);
    const firstEvents = first.facts.filter((f) => f.type === 'damage_event');
    expect(firstEvents).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          value: expect.objectContaining({ amount: 2 }),
        }),
        expect.objectContaining({
          value: expect.objectContaining({ amount: 1 }),
        }),
      ]),
    );

    expect(
      bundle.steps.some(
        (s) =>
          s.eventType === 'sba' &&
          s.facts.some((f) => f.type === 'object_destroyed'),
      ),
    ).toBe(true);

    const priorityCount = bundle.steps.filter(
      (s) => s.eventType === 'priority',
    ).length;
    expect(priorityCount).toBeGreaterThanOrEqual(2);

    const second = damageSteps[1];
    expect(
      second.facts.some((f) => f.type === 'step_occurred' && f.value === true),
    ).toBe(true);
    expect(
      second.facts.find((f) => f.type === 'damage_assignments')?.value,
    ).toBe(0);
    expect(
      second.facts.some(
        (f) =>
          f.type === 'blocked_attacker_no_current_blockers' && f.value === true,
      ),
    ).toBe(true);

    expect(
      bundle.steps.some(
        (s) =>
          s.eventType === 'step_advance' &&
          (s.facts.find((f) => f.type === 'phase_advance')?.value as { to?: string })
            ?.to === 'end_combat',
      ),
    ).toBe(true);

    expect(finalObjects).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          objectId: 'atk1',
          zone: 'battlefield',
          damageMarked: 1,
        }),
        expect.objectContaining({
          objectId: 'blk1',
          zone: 'graveyard',
        }),
      ]),
    );
  });

  it('rejects a gloss that invents second-step damage from both creatures', () => {
    const chronology = renderChronology(bundle, 'pt');
    const badGloss =
      'No segundo passo ambas as criaturas causam dano novamente. A 1/1 causa 1 de dano e a 2/2 causa 2 de dano.';
    const check = validateExplanationAgainstTrail({
      bundle,
      finalObjects,
      chronologyText: chronology,
      glossText: badGloss,
    });
    expect(check.ok).toBe(false);
    expect(check.violations.some((v) => v.code === 'invented_damage')).toBe(
      true,
    );

    const composed = composeAnswerFromChronologyAndGloss({
      bundle,
      gloss: badGloss,
      languageCode: 'pt',
      integrity: check,
      chronologyOnly: true,
      verdict: 'Confirmed',
      assumptions: [],
      citations: ['CR 702.4b'],
      missingInfo: [],
    });
    expect(composed.payload.answer).toContain('Cronologia');
    expect(composed.payload.answer).not.toContain('causam dano novamente');
    expect(composed.processingExplanationStatus).toBe('failed');
  });

  it('accepts a gloss that explains zero assignments without inventing damage', () => {
    const chronology = renderChronology(bundle, 'pt');
    const goodGloss =
      'O segundo passo ocorre porque ambas tinham golpe duplo (702.4b). A 2/2 continua bloqueada sem bloqueadores atuais e sem atropelar, então não atribui dano (509.1h, 510.1c). A 1/1 já foi destruída pela SBA 704.5g.';
    const check = validateExplanationAgainstTrail({
      bundle,
      finalObjects,
      chronologyText: chronology,
      glossText: goodGloss,
    });
    expect(check.ok).toBe(true);

    const composed = composeAnswerFromChronologyAndGloss({
      bundle,
      gloss: goodGloss,
      languageCode: 'pt',
      integrity: check,
      verdict: 'Confirmed',
      assumptions: [],
      citations: ['CR 702.4b', 'CR 509.1h'],
      missingInfo: [],
    });
    expect(composed.payload.answer).toContain(goodGloss);
    expect(composed.processingExplanationStatus).toBe('complete');
  });

  it('finalizes citations as trail ∩ injected minus omitted pins', () => {
    const cites = finalizeAuthoritativeCitations({
      trailCitedRuleRefs: ['510.2', '704.5g', '704.5f', '510.3'],
      llmCitations: ['CR 702.4b', 'CR 704.5f'],
      injectedRuleRefs: ['510.2', '704.5g', '510.3', '702.4b'],
      omittedPinRefs: ['704.5f'],
    });
    expect(cites).toEqual(
      expect.arrayContaining(['CR 510.2', 'CR 704.5g', 'CR 510.3', 'CR 702.4b']),
    );
    expect(cites.some((c) => c.includes('704.5f'))).toBe(false);
  });
});
