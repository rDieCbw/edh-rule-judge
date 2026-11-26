import type { Domain, ToolDescriptor } from '../../shared';

export type McpToolCallResult = {
  ok: boolean;
  structuredContent?: unknown;
  errorMessage?: string;
};

export type McpResource = {
  uri: string;
  name?: string;
  description?: string;
  mimeType?: string;
};

export type McpResourceContents = {
  uri: string;
  mimeType?: string;
  text?: string;
};

export interface McpClientPort {
  listTools(): Promise<ToolDescriptor[]>;
  callTool(
    name: string,
    args: Record<string, unknown>,
  ): Promise<McpToolCallResult>;
  listResources(): Promise<McpResource[]>;
  readResource(uri: string): Promise<McpResourceContents[]>;
}

export interface ToolRegistryPort {
  list(filter?: { domain?: Domain }): ToolDescriptor[];
  get(name: string): ToolDescriptor | undefined;
  syncFromMcp(remoteTools: ToolDescriptor[]): void;
}
