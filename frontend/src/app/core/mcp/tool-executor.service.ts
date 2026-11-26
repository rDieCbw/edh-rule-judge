import { Injectable, inject } from '@angular/core';

import { LOCAL_RAG_ENGINE } from '../rag/tokens';
import { isAllowedToolName } from './allowed-tools';
import type { McpToolCallResult } from './contracts';
import {
  executeSearchLocalRules,
  type SearchLocalRulesArgs,
} from './local-tools/search-local-rules';
import { MCP_CLIENT, TOOL_REGISTRY } from './tokens';
import { validateToolArgs } from './validate-tool-args';

@Injectable()
export class ToolExecutorService {
  private readonly registry = inject(TOOL_REGISTRY);
  private readonly mcp = inject(MCP_CLIENT);
  private readonly rag = inject(LOCAL_RAG_ENGINE);

  async execute(
    name: string,
    args: Record<string, unknown>,
  ): Promise<McpToolCallResult> {
    if (!isAllowedToolName(name)) {
      return {
        ok: false,
        errorMessage: `Tool "${name}" is not on the allowlist.`,
      };
    }

    const descriptor = this.registry.get(name);
    if (!descriptor) {
      return {
        ok: false,
        errorMessage: `Tool "${name}" is not registered.`,
      };
    }

    const validated = validateToolArgs(descriptor.inputSchema, args);
    if (!validated.ok) {
      return { ok: false, errorMessage: validated.error };
    }

    if (descriptor.source === 'local') {
      return this.executeLocal(name, validated.args);
    }

    return this.mcp.callTool(name, validated.args);
  }

  private async executeLocal(
    name: string,
    args: Record<string, unknown>,
  ): Promise<McpToolCallResult> {
    try {
      if (name === 'search_local_rules') {
        const result = await executeSearchLocalRules(
          this.rag,
          args as SearchLocalRulesArgs,
        );
        return { ok: true, structuredContent: result };
      }
      return {
        ok: false,
        errorMessage: `No local handler for tool "${name}".`,
      };
    } catch (error) {
      return {
        ok: false,
        errorMessage:
          error instanceof Error ? error.message : `Local tool "${name}" failed.`,
      };
    }
  }
}
