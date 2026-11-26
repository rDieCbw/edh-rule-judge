import { Injectable } from '@angular/core';
import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';

import type { ToolDescriptor } from '../../shared';
import { API_MCP } from '../api/paths';
import {
  domainsForRemoteTool,
  isAllowedToolName,
  REMOTE_TOOL_FALLBACK_SCHEMAS,
} from './allowed-tools';
import type {
  McpClientPort,
  McpResource,
  McpResourceContents,
  McpToolCallResult,
} from './contracts';

export type McpSdkFactory = () => Promise<{
  client: Client;
  close: () => Promise<void>;
}>;

@Injectable()
export class McpClientService implements McpClientPort {
  private client: Client | null = null;
  private closeSession: (() => Promise<void>) | null = null;
  private connectPromise: Promise<Client> | null = null;
  private sdkFactory: McpSdkFactory | null = null;

  /** Test seam — inject a fake MCP session without network. */
  setSdkFactory(factory: McpSdkFactory | null): void {
    this.sdkFactory = factory;
  }

  async listTools(): Promise<ToolDescriptor[]> {
    const client = await this.ensureConnected();
    const listed = await client.listTools();
    return (listed.tools ?? [])
      .filter((tool) => isAllowedToolName(tool.name))
      .map((tool) => this.toDescriptor(tool));
  }

  async callTool(
    name: string,
    args: Record<string, unknown>,
  ): Promise<McpToolCallResult> {
    if (!isAllowedToolName(name)) {
      return {
        ok: false,
        errorMessage: `Tool "${name}" is not on the allowlist.`,
      };
    }

    try {
      const client = await this.ensureConnected();
      // Privacy: only schema-validated tool name + arguments — never prompts.
      const result = await client.callTool({
        name,
        arguments: args,
      });

      if (result.isError) {
        const text = extractText(result.content);
        return {
          ok: false,
          errorMessage: text || `Tool "${name}" returned an error.`,
        };
      }

      return {
        ok: true,
        structuredContent:
          result.structuredContent ??
          (result.content !== undefined ? result.content : undefined),
      };
    } catch (error) {
      return {
        ok: false,
        errorMessage:
          error instanceof Error ? error.message : `Tool "${name}" failed.`,
      };
    }
  }

  async listResources(): Promise<McpResource[]> {
    const client = await this.ensureConnected();
    const listed = await client.listResources();
    return (listed.resources ?? []).map((resource) => ({
      uri: resource.uri,
      name: resource.name,
      description: resource.description,
      mimeType: resource.mimeType,
    }));
  }

  async readResource(uri: string): Promise<McpResourceContents[]> {
    const client = await this.ensureConnected();
    const result = await client.readResource({ uri });
    return (result.contents ?? []).map((item) => ({
      uri: item.uri,
      mimeType: item.mimeType,
      text: 'text' in item ? item.text : undefined,
    }));
  }

  async close(): Promise<void> {
    if (this.closeSession) {
      await this.closeSession();
    }
    this.client = null;
    this.closeSession = null;
    this.connectPromise = null;
  }

  private async ensureConnected(): Promise<Client> {
    if (this.client) {
      return this.client;
    }
    if (!this.connectPromise) {
      this.connectPromise = this.connect();
    }
    try {
      return await this.connectPromise;
    } catch (error) {
      this.connectPromise = null;
      throw error;
    }
  }

  private async connect(): Promise<Client> {
    if (this.sdkFactory) {
      const session = await this.sdkFactory();
      this.client = session.client;
      this.closeSession = session.close;
      return this.client;
    }

    const client = new Client({
      name: 'magic-ai-angular',
      version: '0.1.0',
    });
    const url = new URL(API_MCP, globalThis.location?.origin ?? 'http://127.0.0.1');
    const transport = new StreamableHTTPClientTransport(url);
    await client.connect(transport);
    this.client = client;
    this.closeSession = async () => {
      try {
        await transport.terminateSession();
      } catch {
        // Session may already be gone.
      }
      await client.close();
    };
    return client;
  }

  private toDescriptor(tool: {
    name: string;
    description?: string;
    inputSchema?: object;
  }): ToolDescriptor {
    return {
      name: tool.name,
      description: tool.description ?? tool.name,
      domains: domainsForRemoteTool(tool.name),
      source: 'remote',
      inputSchema:
        tool.inputSchema ??
        REMOTE_TOOL_FALLBACK_SCHEMAS[tool.name] ?? { type: 'object' },
    };
  }
}

function extractText(content: unknown): string {
  if (!Array.isArray(content)) {
    return '';
  }
  return content
    .map((part) => {
      if (
        part &&
        typeof part === 'object' &&
        'type' in part &&
        (part as { type: string }).type === 'text' &&
        'text' in part
      ) {
        return String((part as { text: string }).text);
      }
      return '';
    })
    .filter(Boolean)
    .join('\n');
}
