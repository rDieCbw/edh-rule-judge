import { TestBed } from '@angular/core/testing';
import { vi } from 'vitest';

import { MCP_CLIENT, TOOL_REGISTRY } from './tokens';
import { ToolDiscoveryService } from './tool-discovery.service';
import { ToolRegistryService } from './tool-registry.service';

describe('ToolDiscoveryService', () => {
  it('syncs remote tools into the registry once', async () => {
    const listTools = vi.fn(async () => [
      {
        name: 'search_cards',
        description: 'search',
        domains: ['deckbuilding' as const],
        source: 'remote' as const,
        inputSchema: { type: 'object' },
      },
    ]);

    TestBed.configureTestingModule({
      providers: [
        ToolDiscoveryService,
        ToolRegistryService,
        { provide: TOOL_REGISTRY, useExisting: ToolRegistryService },
        {
          provide: MCP_CLIENT,
          useValue: {
            listTools,
            callTool: async () => ({ ok: false }),
            listResources: async () => [],
            readResource: async () => [],
          },
        },
      ],
    });

    const discovery = TestBed.inject(ToolDiscoveryService);
    const registry = TestBed.inject(ToolRegistryService);

    await discovery.ensureRemoteTools();
    await discovery.ensureRemoteTools();

    expect(listTools).toHaveBeenCalledTimes(1);
    expect(registry.get('search_cards')?.source).toBe('remote');
    expect(registry.get('search_local_rules')?.source).toBe('local');
  });
});
