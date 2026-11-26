from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.mcp import build_streamable_http_app, mcp
from app.routes import router as api_router

CORS_ORIGINS = [
    "http://127.0.0.1:4200",
    "http://localhost:4200",
    "http://127.0.0.1:4201",
    "http://localhost:4201",
]

# Build the Streamable HTTP app before lifespan so session_manager exists.
mcp_http_app = build_streamable_http_app()


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    async with mcp.session_manager.run():
        yield


app = FastAPI(title="App API", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=CORS_ORIGINS,
    allow_credentials=False,
    allow_methods=["GET", "POST", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["Mcp-Session-Id"],
)

app.include_router(api_router)
# Mount after REST routes; only handles /api/mcp (and subpaths).
app.mount("/api/mcp", mcp_http_app)
