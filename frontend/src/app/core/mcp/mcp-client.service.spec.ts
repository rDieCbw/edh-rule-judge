import { TestBed } from '@angular/core/testing';

import { McpClientService } from './mcp-client.service';

describe('McpClientService', () => {
  let service: McpClientService;
  let lastCallArgs: { name: string; arguments?: Record<string, unknown> } | null;

  beforeEach(() => {
    lastCallArgs = null;
    TestBed.configureTestingModule({ providers: [McpClientService] });
    service = TestBed.inject(McpClientService);

    service.setSdkFactory(async () => {
      const client = {
        listTools: async () => ({
          tools: [
            {
              name: 'get_card_by_name',
              description: 'Lookup card',
              inputSchema: {
                type: 'object',
                properties: { exact: { type: 'string' } },
              },
            },
            {
              name: 'not_allowed_tool',
              description: 'filtered out',
              inputSchema: { type: 'object' },
            },
          ],
        }),
        callTool: async (params: {
          name: string;
          arguments?: Record<string, unknown>;
        }) => {
          lastCallArgs = params;
          return {
            content: [{ type: 'text', text: 'ok' }],
            structuredContent: { name: 'Lightning Bolt' },
            isError: false,
          };
        },
        listResources: async () => ({ resources: [] }),
        readResource: async () => ({ contents: [] }),
      };
      return {
        client: client as never,
        close: async () => undefined,
      };
    });
  });

  it('lists only allowlisted tools', async () => {
    const tools = await service.listTools();
    expect(tools.map((t) => t.name)).toEqual(['get_card_by_name']);
    expect(tools[0]?.source).toBe('remote');
  });

  it('callTool sends only name and arguments (no prompt fields)', async () => {
    const result = await service.callTool('get_card_by_name', {
      exact: 'Lightning Bolt',
    });
    expect(result.ok).toBe(true);
    expect(lastCallArgs).toEqual({
      name: 'get_card_by_name',
      arguments: { exact: 'Lightning Bolt' },
    });
    expect(lastCallArgs).not.toHaveProperty('message');
    expect(lastCallArgs).not.toHaveProperty('messages');
  });

  it('rejects non-allowlisted tool names', async () => {
    const result = await service.callTool('evil_eval', { code: '1+1' });
    expect(result.ok).toBe(false);
    expect(lastCallArgs).toBeNull();
  });
});
