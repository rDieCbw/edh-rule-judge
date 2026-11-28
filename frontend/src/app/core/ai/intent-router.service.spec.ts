import { TestBed } from '@angular/core/testing';

import type { GenerateEvent, LocalAiRuntimePort } from './contracts';
import { IntentRouterService } from './intent-router.service';
import { LOCAL_AI_RUNTIME } from './tokens';

describe('IntentRouterService', () => {
  let router: IntentRouterService;
  let generatePlans: Array<() => AsyncIterable<GenerateEvent>>;

  const tools = [
    'search_local_rules',
    'get_card_by_name',
    'search_combos',
  ];
  const corpora = ['comprehensive_rules'];

  beforeEach(() => {
    generatePlans = [];
    const runtime: LocalAiRuntimePort = {
      isReady: () => true,
      generate: async function* () {
        const next = generatePlans.shift();
        if (!next) {
          yield { type: 'token', text: 'not-json' };
          yield { type: 'done' };
          return;
        }
        yield* next();
      },
    };

    TestBed.configureTestingModule({
      providers: [
        IntentRouterService,
        { provide: LOCAL_AI_RUNTIME, useValue: runtime },
      ],
    });
    router = TestBed.inject(IntentRouterService);
  });

  it('classifies from structured LLM JSON without tool selection', async () => {
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({
          languageCode: 'pt',
          languageConfidence: 0.95,
          domain: 'judge',
          confidence: 0.88,
          needsClarify: false,
          questions: [],
          assumptions: [],
          corpusId: 'comprehensive_rules',
        }),
      };
      yield { type: 'done' };
    });

    const result = await router.classify({
      message: 'Como funciona a pilha?',
      availableTools: tools,
      availableCorpora: corpora,
    });

    expect(result.domain).toBe('judge');
    expect(result.language.code).toBe('pt');
    expect(result.corpusId).toBe('comprehensive_rules');
    expect(result.questionKind).toBe('rule_interpretation');
    expect(result.usedFallback).toBeFalsy();
  });

  it('retries once then falls back safely on bad JSON', async () => {
    generatePlans.push(async function* () {
      yield { type: 'token', text: 'nope' };
      yield { type: 'done' };
    });
    generatePlans.push(async function* () {
      yield { type: 'token', text: 'still-nope' };
      yield { type: 'done' };
    });

    const result = await router.classify({
      message: 'hello',
      availableTools: tools,
      availableCorpora: corpora,
    });

    expect(result.usedFallback).toBe(true);
    expect(result.domain).toBe('judge');
    expect(result.language.code).toBe('und');
    expect(result.corpusId).toBe('comprehensive_rules');
  });

  it('accepts judge domain for combo-style questions', async () => {
    generatePlans.push(async function* () {
      yield {
        type: 'token',
        text: JSON.stringify({
          languageCode: 'en',
          languageConfidence: 0.9,
          domain: 'judge',
          confidence: 0.8,
          needsClarify: false,
          questions: [],
          assumptions: [],
          corpusId: 'comprehensive_rules',
        }),
      };
      yield { type: 'done' };
    });

    const result = await router.classify({
      message: 'How does this infinite loop resolve on the stack?',
      availableTools: tools,
      availableCorpora: corpora,
    });

    expect(result.domain).toBe('judge');
  });
});
