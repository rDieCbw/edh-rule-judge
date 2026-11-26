import { Injectable, inject } from '@angular/core';

import { MCP_CLIENT, TOOL_REGISTRY } from './tokens';

@Injectable()
export class ToolDiscoveryService {
  private readonly mcp = inject(MCP_CLIENT);
  private readonly registry = inject(TOOL_REGISTRY);

  private synced = false;
  private syncPromise: Promise<void> | null = null;

  async ensureRemoteTools(force = false): Promise<void> {
    if (this.synced && !force) {
      return;
    }
    if (!this.syncPromise || force) {
      this.syncPromise = this.discover();
    }
    await this.syncPromise;
  }

  private async discover(): Promise<void> {
    const remote = await this.mcp.listTools();
    this.registry.syncFromMcp(remote);
    this.synced = true;
  }
}
