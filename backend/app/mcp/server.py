"""MCP data gateway — tools and resources only, no AI."""

from mcp.server import MCPServer
from mcp.server.transport_security import TransportSecuritySettings

mcp = MCPServer("Magic AI Data")

# Local docker / ng serve origins (mirrored in FastAPI CORS).
TRANSPORT_SECURITY = TransportSecuritySettings(
    allowed_hosts=[
        "localhost",
        "localhost:*",
        "127.0.0.1",
        "127.0.0.1:*",
        "backend",
        "backend:*",
    ],
    allowed_origins=[
        "http://127.0.0.1:4200",
        "http://localhost:4200",
        "http://127.0.0.1:4201",
        "http://localhost:4201",
        "http://127.0.0.1:8000",
        "http://localhost:8000",
        "http://127.0.0.1:8001",
        "http://localhost:8001",
    ],
)


def build_streamable_http_app():
    """Build the Streamable HTTP ASGI app (must run before lifespan uses session_manager)."""
    return mcp.streamable_http_app(
        streamable_http_path="/",
        transport_security=TRANSPORT_SECURITY,
    )
