import { cloneGameState } from '../game-state/game-state.defaults';
import { compactFinalObjects } from '../game-state/final-objects';
import { combatDamageTwoStepsFixture } from '../game-state/fixtures/combat-damage-two-steps';
import { resolveSituational } from '../game-state/resolver/resolve-situational';
import { buildNarrativeFromTrail } from '../engine';
import type { GenerateEvent, LocalAiRuntimePort } from './contracts';
import {
  EXPLANATION_MAX_TOKENS,
  buildDeterministicEnginePayload,
  enrichEngineExplanation,
} from './enrich-engine-explanation';

describe('enrichEngineExplanation', () => {
  const trail = resolveSituational(cloneGameState(combatDamageTwoStepsFixture));
  const finalObjects = compactFinalObjects(trail.finalState);
  const bundle = buildNarrativeFromTrail({ trail, finalObjects });

  it('builds chronology markdown without calling the LLM', () => {
    const early = buildDeterministicEnginePayload({
      bundle,
      languageCode: 'en',
      trailCitedRuleRefs: trail.citedRuleRefs,
      injectedRuleRefs: trail.citedRuleRefs,
      omittedPinRefs: [],
      scope: 'local',
      assumptions: [
        'Player A is attacking with a 2/2 with double strike',
        'Neither creature has trample',
      ],
    });
    expect(early.markdown).toContain('## Verdict');
    expect(early.markdown).toContain('Confirmed');
    expect(early.markdown).toContain('Neither creature has trample');
    expect(early.markdown).not.toMatch(/## Assumptions\n\(none\)/);
    expect(early.payload.answer).toContain(
      '**Chronology (authoritative — Rules Engine)**',
    );
    expect(early.payload.answer).not.toContain('## Chronology');
    expect(early.payload.answer.length).toBeGreaterThan(20);
    expect(early.markdown).not.toContain('<think>');
  });

  it('uses EXPLANATION_MAX_TOKENS=256 and keeps chronology on length', async () => {
    let seenMax: number | undefined;
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (req) {
        seenMax = req.maxTokens;
        expect(req.stream).toBe(false);
        expect(req.responseFormat?.type).toBe('json_object');
        yield { type: 'token', text: '{"explanation":"partial' };
        yield { type: 'done', finishReason: 'length' };
      },
    };

    const result = await enrichEngineExplanation({
      runtime,
      messages: [{ role: 'user', content: 'what happens?' }],
      bundle,
      languageCode: 'en',
      trailCitedRuleRefs: trail.citedRuleRefs,
      injectedRuleRefs: trail.citedRuleRefs,
      omittedPinRefs: [],
      scope: 'local',
      coverageRegime: 'guaranteed',
      resolutionStatus: 'answered',
      trailValidationOk: true,
    });

    expect(seenMax).toBe(EXPLANATION_MAX_TOKENS);
    expect(EXPLANATION_MAX_TOKENS).toBe(256);
    expect(result.answerSource).toBe('deterministic_fallback');
    expect(result.processingResult.output.finalAnswerSource).toBe(
      'deterministic_fallback',
    );
    expect(result.processingResult.resolution.status).toBe('answered');
    expect(result.assistantMessage).toContain('## Verdict');
    expect(result.assistantMessage).not.toContain('<think>');
  });

  it('discards invented-damage gloss and keeps chronology', async () => {
    const badGloss = JSON.stringify({
      explanation:
        'No segundo passo ambas as criaturas causam dano novamente. A 1/1 causa 1 de dano e a 2/2 causa 2 de dano.',
      citations: ['CR 702.4b'],
      limitations: [],
    });
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (): AsyncIterable<GenerateEvent> {
        yield { type: 'token', text: badGloss };
        yield { type: 'done', finishReason: 'stop' };
      },
    };

    const result = await enrichEngineExplanation({
      runtime,
      messages: [{ role: 'user', content: 'o que acontece?' }],
      bundle,
      languageCode: 'pt',
      trailCitedRuleRefs: trail.citedRuleRefs,
      injectedRuleRefs: trail.citedRuleRefs,
      omittedPinRefs: [],
      scope: 'local',
      coverageRegime: 'guaranteed',
      resolutionStatus: 'answered',
      trailValidationOk: true,
    });

    expect(result.integrityOk).toBe(false);
    expect(result.answerSource).toBe('deterministic_fallback');
    expect(result.assistantMessage).not.toContain('causam dano novamente');
    expect(result.processingResult.explanation.status).toBe('failed');
    expect(result.processingResult.output.finalAnswerSource).toBe(
      'deterministic_fallback',
    );
  });

  it('accepts a valid explanation enrichment', async () => {
    const good = JSON.stringify({
      explanation:
        'The second step occurs because both had double strike (702.4b). The 2/2 remains blocked without current blockers and without trample, so it assigns no damage.',
      citations: ['CR 702.4b', 'CR 509.1h'],
      limitations: [],
    });
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* () {
        yield { type: 'token', text: good };
        yield { type: 'done', finishReason: 'stop' };
      },
    };

    const result = await enrichEngineExplanation({
      runtime,
      messages: [{ role: 'user', content: 'what happens?' }],
      bundle,
      languageCode: 'en',
      trailCitedRuleRefs: trail.citedRuleRefs,
      injectedRuleRefs: trail.citedRuleRefs,
      omittedPinRefs: [],
      scope: 'local',
      coverageRegime: 'guaranteed',
      resolutionStatus: 'answered',
      trailValidationOk: true,
    });

    expect(result.integrityOk).toBe(true);
    expect(result.answerSource).toBe('llm_enrichment');
    expect(result.assistantMessage).toContain('double strike');
    expect(result.processingResult.generation.status).toBe('completed');
    expect(result.processingResult.output.finalAnswerSource).toBe(
      'llm_enrichment',
    );
  });
});
