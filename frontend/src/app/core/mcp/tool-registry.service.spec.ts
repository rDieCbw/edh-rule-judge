import { TestBed } from '@angular/core/testing';

import { SEARCH_LOCAL_RULES_TOOL } from './allowed-tools';
import { ToolRegistryService } from './tool-registry.service';

describe('ToolRegistryService', () => {
  let registry: ToolRegistryService;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [ToolRegistryService] });
    registry = TestBed.inject(ToolRegistryService);
  });

  it('seeds local search_local_rules and merges allowlisted remotes', () => {
    expect(registry.get('search_local_rules')?.source).toBe('local');

    registry.syncFromMcp([
      {
        name: 'get_card_by_name',
        description: 'named',
        domains: ['rules'],
        source: 'remote',
        inputSchema: { type: 'object' },
      },
      {
        name: 'evil_eval',
        description: 'should be dropped',
        domains: ['rules'],
        source: 'remote',
        inputSchema: { type: 'object' },
      },
    ]);

    const names = registry.list().map((t) => t.name);
    expect(names).toContain(SEARCH_LOCAL_RULES_TOOL.name);
    expect(names).toContain('get_card_by_name');
    expect(names).not.toContain('evil_eval');
    expect(registry.get('search_local_rules')?.source).toBe('local');
  });
});
