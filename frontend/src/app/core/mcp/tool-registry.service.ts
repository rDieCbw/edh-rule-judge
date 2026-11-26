import { Injectable } from '@angular/core';

import type { Domain, ToolDescriptor } from '../../shared';
import {
  isAllowedToolName,
  SEARCH_LOCAL_RULES_TOOL,
} from './allowed-tools';
import type { ToolRegistryPort } from './contracts';

@Injectable()
export class ToolRegistryService implements ToolRegistryPort {
  private readonly localTools: ToolDescriptor[] = [SEARCH_LOCAL_RULES_TOOL];
  private remoteTools: ToolDescriptor[] = [];

  list(filter?: { domain?: Domain }): ToolDescriptor[] {
    const all = [...this.localTools, ...this.remoteTools].filter((tool) =>
      isAllowedToolName(tool.name),
    );
    if (!filter?.domain) {
      return all;
    }
    return all.filter((tool) => tool.domains.includes(filter.domain!));
  }

  get(name: string): ToolDescriptor | undefined {
    if (!isAllowedToolName(name)) {
      return undefined;
    }
    return this.list().find((tool) => tool.name === name);
  }

  syncFromMcp(remoteTools: ToolDescriptor[]): void {
    this.remoteTools = remoteTools
      .filter((tool) => isAllowedToolName(tool.name) && tool.source === 'remote')
      .map((tool) => ({ ...tool, source: 'remote' as const }));
  }
}
