# App

API Python (FastAPI) e interface Angular (Magic AI), sobem juntas com Docker Compose.

## Subir

```bash
docker compose up --build
```

- Interface: http://127.0.0.1:4201  
  (Compose publica `4201` no host; dentro do container o `ng serve` escuta em `4200` — o log do container pode mostrar `localhost:4200`, use sempre **4201** no browser.)
- API: http://127.0.0.1:8001/health e http://127.0.0.1:8001/api/hello  
  (MCP em `/api/mcp`; Comprehensive Rules em `/api/rules/comprehensive*`.)
