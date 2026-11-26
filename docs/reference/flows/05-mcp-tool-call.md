# Flow 05 — MCP tool call

```mermaid
sequenceDiagram
  participant Orch as AgentOrchestrator
  participant Disc as ToolDiscovery
  participant Mcp as McpClient
  participant Reg as ToolRegistry
  participant Intent as IntentRouter
  participant Exec as ToolExecutor
  participant Srv as FastAPI_MCP

  Orch->>Disc: ensureRemoteTools
  Disc->>Mcp: listTools
  Mcp->>Srv: tools/list
  Srv-->>Mcp: remote tools
  Mcp-->>Disc: filtered by ALLOWED_TOOL_NAMES
  Disc->>Reg: syncFromMcp
  Orch->>Intent: classify with registry.list names
  Intent-->>Orch: toolAllowlist
  Note over Orch: allowlist = LLM picks intersect inventory intersect isAllowedToolName
  Orch->>Exec: execute(name, args)
  Exec->>Reg: get descriptor
  alt local search_local_rules
    Exec->>Exec: local handler + RAG
  else remote
    Exec->>Mcp: callTool
    Mcp->>Srv: tools/call
    Srv-->>Mcp: result
  end
  Exec-->>Orch: ok + structuredContent
```

## Security vs dynamics

- **`ALLOWED_TOOL_NAMES`**: MCP ingress security filter (not user-message keyword extraction).
- **Tool selection for a turn**: LLM `toolAllowlist` ∩ live registry ∩ allowlist gate.
