# Flow 07 — Backend gateway

```mermaid
flowchart TB
  subgraph fastapi [FastAPI]
    main[app.main]
    rest[api_router REST]
    mcpMount["/api/mcp streamable HTTP"]
    main --> rest
    main --> mcpMount
  end

  subgraph mcpTools [MCP_tools]
    rules[tools_rules]
    scry[tools_scryfall]
    spell[tools_spellbook]
  end

  mcpMount --> rules
  mcpMount --> scry
  mcpMount --> spell
  rest --> services[services layer]
  rules --> services
  scry --> services
  spell --> services
  services --> scryfallAPI[Scryfall]
  services --> spellbookAPI[CommanderSpellbook]
  services --> crDoc[ComprehensiveRules document]
```

## Notes

- No LLM / embeddings on the server.
- Browser sends **tool arguments only**, never full chat transcripts.
- Full symbol inventory: [`../backend/INDEX.md`](../backend/INDEX.md).
