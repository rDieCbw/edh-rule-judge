import { cloneGameState } from '../game-state/game-state.defaults';
import { compactFinalObjects } from '../game-state/final-objects';
import { combatDamageTwoStepsFixture } from '../game-state/fixtures/combat-damage-two-steps';
import { resolveSituational } from '../game-state/resolver/resolve-situational';
import { buildNarrativeFromTrail } from '../engine';
import type { GenerateEvent, LocalAiRuntimePort, TurnEvent } from './contracts';
import {
  EXPLANATION_MAX_TOKENS,
  buildDeterministicEnginePayload,
  enrichEngineExplanation,
} from './enrich-engine-explanation';

async function runEnrich(
  input: Parameters<typeof enrichEngineExplanation>[0],
): Promise<{
  events: TurnEvent[];
  result: Awaited<
    ReturnType<typeof enrichEngineExplanation> extends AsyncGenerator<
      infer _E,
      infer R
    >
      ? Promise<R>
      : never
  >;
}> {
  const events: TurnEvent[] = [];
  const gen = enrichEngineExplanation(input);
  let next = await gen.next();
  while (!next.done) {
    events.push(next.value);
    next = await gen.next();
  }
  return { events, result: next.value };
}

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

  it('streams tokens with maxTokens cap and keeps chronology on length', async () => {
    let seenMax: number | undefined;
    let seenStream: boolean | undefined;
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (req) {
        seenMax = req.maxTokens;
        seenStream = req.stream;
        expect(req.responseFormat).toBeUndefined();
        yield { type: 'token', text: 'partial gloss cut off' };
        yield { type: 'done', finishReason: 'length' };
      },
    };

    const { events, result } = await runEnrich({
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
    expect(seenStream).toBe(true);
    expect(EXPLANATION_MAX_TOKENS).toBe(768);
    expect(
      events.some((e) => e.type === 'token' && e.text.includes('partial gloss')),
    ).toBe(true);
    // Truncated gloss may still pass integrity; chronology body must remain.
    expect(result.assistantMessage).toContain('## Verdict');
    expect(result.processingResult.resolution.status).toBe('answered');
  });

  it('preserves streamed <think> in finalText when gloss is empty (length)', async () => {
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* () {
        yield {
          type: 'token',
          text: '<think>\nReasoning about first strike…\n',
        };
        yield { type: 'done', finishReason: 'length' };
      },
    };

    const { result } = await runEnrich({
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

    expect(result.answerSource).toBe('deterministic_fallback');
    expect(result.assistantMessage).toContain('<think>');
    expect(result.assistantMessage).toContain('Reasoning about first strike');
    expect(result.assistantMessage).toContain('</think>');
    expect(result.assistantMessage).toContain('## Verdict');
  });

  it('discards invented-damage gloss and keeps chronology', async () => {
    const badGloss =
      'No segundo passo ambas as criaturas causam dano novamente. A 1/1 causa 1 de dano e a 2/2 causa 2 de dano.';
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* (): AsyncIterable<GenerateEvent> {
        yield { type: 'token', text: badGloss };
        yield { type: 'done', finishReason: 'stop' };
      },
    };

    const { result } = await runEnrich({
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

  it('accepts a valid explanation enrichment and yields tokens', async () => {
    const good =
      'The second step occurs because both had double strike (702.4b). The 2/2 remains blocked without current blockers and without trample, so it assigns no damage.';
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* () {
        yield { type: 'token', text: good.slice(0, 40) };
        yield { type: 'token', text: good.slice(40) };
        yield { type: 'done', finishReason: 'stop' };
      },
    };

    const { events, result } = await runEnrich({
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

    const tokenTexts = events
      .filter((e): e is Extract<TurnEvent, { type: 'token' }> => e.type === 'token')
      .map((e) => e.text)
      .join('');
    expect(tokenTexts).toContain('double strike');
    expect(result.integrityOk).toBe(true);
    expect(result.answerSource).toBe('llm_enrichment');
    expect(result.assistantMessage).toContain('double strike');
    expect(result.streamedRaw).toContain('double strike');
    // Successful enrich keeps exact stream (no structured rewrite).
    expect(result.assistantMessage).toBe(result.streamedRaw);
    expect(result.processingResult.generation.status).toBe('completed');
    expect(result.processingResult.output.finalAnswerSource).toBe(
      'llm_enrichment',
    );
  });
});
