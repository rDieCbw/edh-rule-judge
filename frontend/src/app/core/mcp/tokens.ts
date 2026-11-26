import { InjectionToken } from '@angular/core';

import type { McpClientPort, ToolRegistryPort } from './contracts';

export const MCP_CLIENT = new InjectionToken<McpClientPort>('MCP_CLIENT');
export const TOOL_REGISTRY = new InjectionToken<ToolRegistryPort>('TOOL_REGISTRY');
