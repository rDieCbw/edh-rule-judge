import type { Domain } from './domain';

export type ToolSource = 'local' | 'remote';

export type ToolDescriptor = {
  name: string;
  description: string;
  domains: Domain[];
  inputSchema: object;
  outputSchema?: object;
  source: ToolSource;
};
