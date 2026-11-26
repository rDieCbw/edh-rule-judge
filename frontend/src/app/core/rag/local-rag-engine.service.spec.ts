import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { API_RULES_COMPREHENSIVE, API_RULES_METADATA } from '../api/paths';
import { EMBEDDING_MODEL_ID } from '../ai/model-catalog';
import { InMemoryRagStore, RAG_STORE } from '../storage';
import { EMBEDDING_ENGINE } from './tokens';
import { LocalRagEngineService } from './local-rag-engine.service';

describe('LocalRagEngineService', () => {
  let engine: LocalRagEngineService;
  let http: HttpTestingController;
  let store: InMemoryRagStore;
  let embedCalls: string[][];

  beforeEach(() => {
    embedCalls = [];
    store = new InMemoryRagStore();

    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideHttpClientTesting(),
        LocalRagEngineService,
        { provide: RAG_STORE, useValue: store },
        {
          provide: EMBEDDING_ENGINE,
          useValue: {
            isReady: () => true,
            embed: async (texts: string[]) => {
              embedCalls.push(texts);
              return texts.map((_, i) => {
                const v = new Array(4).fill(0);
                v[i % 4] = 1;
                return v;
              });
            },
          },
        },
      ],
    });

    engine = TestBed.inject(LocalRagEngineService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    http.verify();
  });

  it('skips rebuild when version and modelId already match', async () => {
    await store.putCorpusMeta({
      corpusId: 'comprehensive_rules',
      version: '2026-11-06',
      modelId: EMBEDDING_MODEL_ID,
      chunkCount: 2,
      updatedAt: '2026-11-06T00:00:00.000Z',
    });
    await store.putChunks([
      {
        id: '104.3c',
        corpusId: 'comprehensive_rules',
        ruleRef: '104.3c',
        text: '104.3c. Empty library.',
        sectionId: '104',
        parentId: '104.3',
        crossReferences: [],
        corpusVersion: '2026-11-06',
        modelId: EMBEDDING_MODEL_ID,
      },
    ]);
    await store.putVectors([
      {
        id: '104.3c',
        corpusId: 'comprehensive_rules',
        embedding: [0, 1, 0, 0],
      },
    ]);

    const pending = engine.ensureIndex();
    http.expectOne(API_RULES_METADATA).flush({
      version: '2026-11-06',
      published_at: '2026-11-06',
      source_name: 'CR',
      source_url: 'https://example.test',
      rule_count: 1,
      section_count: 1,
    });
    const status = await pending;

    expect(status.ready).toBe(true);
    expect(status.version).toBe('2026-11-06');
    expect(embedCalls.length).toBe(0);
    http.expectNone(API_RULES_COMPREHENSIVE);
  });

  it('indexes document and retrieves EN/PT queries to the same rule', async () => {
    const pending = engine.ensureIndex();
    http.expectOne(API_RULES_METADATA).flush({
      version: '2026-11-06',
      published_at: '2026-11-06',
      source_name: 'CR',
      source_url: 'https://example.test',
      rule_count: 3,
      section_count: 1,
    });
    // Allow ensureIndex to proceed past metadata → getDocument().
    await Promise.resolve();
    await Promise.resolve();

    http.expectOne(API_RULES_COMPREHENSIVE).flush({
      metadata: {
        version: '2026-11-06',
        published_at: '2026-11-06',
        source_name: 'CR',
        source_url: 'https://example.test',
        rule_count: 3,
        section_count: 1,
      },
      sections: [],
      rules: [
        {
          rule_id: '100',
          text: 'General',
          section_id: '100',
          parent_id: null,
          children_ids: [],
          examples: [],
          cross_references: [],
          depth: 1,
        },
        {
          rule_id: '100.1a',
          text: 'A two-player game.',
          section_id: '100',
          parent_id: '100.1',
          children_ids: [],
          examples: [],
          cross_references: [],
          depth: 3,
        },
        {
          rule_id: '104.3c',
          text:
            'If a player is required to draw more cards than are left in their library, they draw the remaining cards and then lose the game.',
          section_id: '104',
          parent_id: '104.3',
          children_ids: [],
          examples: [],
          cross_references: [],
          depth: 3,
        },
      ],
    });

    const status = await pending;
    expect(status.ready).toBe(true);
    expect(status.chunkCount).toBe(2);
    expect(embedCalls.length).toBeGreaterThan(0);

    // Plant embeddings so 104.3c is nearest for both queries.
    await store.putVectors([
      {
        id: '100.1a',
        corpusId: 'comprehensive_rules',
        embedding: [1, 0, 0, 0],
      },
      {
        id: '104.3c',
        corpusId: 'comprehensive_rules',
        embedding: [0, 1, 0, 0],
      },
    ]);
    // Force memory reload with planted vectors.
    (engine as unknown as { memory: null }).memory = null;

    const embedSpy = TestBed.inject(EMBEDDING_ENGINE);
    const originalEmbed = embedSpy.embed.bind(embedSpy);
    embedSpy.embed = async (texts: string[]) => {
      if (texts.length === 1) {
        return [[0, 1, 0, 0]];
      }
      return originalEmbed(texts);
    };

    const en = await engine.retrieve({
      corpusId: 'comprehensive_rules',
      text: 'What happens when a player draws from an empty library?',
      topK: 2,
    });
    const pt = await engine.retrieve({
      corpusId: 'comprehensive_rules',
      text: 'O que acontece se um jogador precisar comprar e o grimório estiver vazio?',
      topK: 2,
    });

    expect(en[0]?.ruleRef).toBe('104.3c');
    expect(pt[0]?.ruleRef).toBe('104.3c');
  });
});
