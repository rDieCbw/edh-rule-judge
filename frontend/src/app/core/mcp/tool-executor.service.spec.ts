import { TestBed } from '@angular/core/testing';

import { LOCAL_RAG_ENGINE } from '../rag';
import { MCP_CLIENT } from './tokens';
import { ToolExecutorService } from './tool-executor.service';
import { ToolRegistryService } from './tool-registry.service';
import { TOOL_REGISTRY } from './tokens';

describe('ToolExecutorService', () => {
  let executor: ToolExecutorService;
  let mcpCalls: { name: string; args: Record<string, unknown> }[];

  beforeEach(() => {
    mcpCalls = [];
    TestBed.configureTestingModule({
      providers: [
        ToolExecutorService,
        ToolRegistryService,
        { provide: TOOL_REGISTRY, useExisting: ToolRegistryService },
        {
          provide: LOCAL_RAG_ENGINE,
          useValue: {
            retrieve: async () => [
              {
                id: '104.3c',
                ruleRef: '104.3c',
                text: 'Empty library loss.',
                score: 1,
              },
            ],
            indexStatus: async () => ({ ready: true, version: 'test' }),
            ensureIndex: async () => ({ ready: true, version: 'test' }),
          },
        },
        {
          provide: MCP_CLIENT,
          useValue: {
            listTools: async () => [],
            callTool: async (name: string, args: Record<string, unknown>) => {
              mcpCalls.push({ name, args });
              return { ok: true, structuredContent: { id: 'card' } };
            },
            listResources: async () => [],
            readResource: async () => [],
          },
        },
      ],
    });

    const registry = TestBed.inject(ToolRegistryService);
    registry.syncFromMcp([
      {
        name: 'get_card',
        description: 'by id',
        domains: ['rules'],
        source: 'remote',
        inputSchema: {
          type: 'object',
          additionalProperties: false,
          required: ['card_id'],
          properties: { card_id: { type: 'string' } },
        },
      },
    ]);
    executor = TestBed.inject(ToolExecutorService);
  });

  it('runs search_local_rules via RAG without MCP', async () => {
    const result = await executor.execute('search_local_rules', {
      query: 'empty library',
      rule_number: '104.3c',
    });
    expect(result.ok).toBe(true);
    expect(mcpCalls).toEqual([]);
    expect(result.structuredContent).toMatchObject({ count: 1 });
  });

  it('forwards remote tools to MCP after validation', async () => {
    const result = await executor.execute('get_card', {
      card_id: 'abc',
    });
    expect(result.ok).toBe(true);
    expect(mcpCalls).toEqual([{ name: 'get_card', args: { card_id: 'abc' } }]);
  });

  it('rejects unknown and invalid args', async () => {
    expect((await executor.execute('evil_eval', {})).ok).toBe(false);
    expect((await executor.execute('get_card', {})).ok).toBe(false);
    expect(mcpCalls).toEqual([]);
  });
});
