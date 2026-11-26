"""Technical logging helpers for MCP tools (no conversation content)."""

from __future__ import annotations

import logging
import time
from collections.abc import Callable, Mapping
from functools import wraps
from typing import Any, TypeVar

from fastapi import HTTPException
from mcp.server.mcpserver.exceptions import ToolError

logger = logging.getLogger("app.mcp")

F = TypeVar("F", bound=Callable[..., Any])


def log_tool_call(tool_name: str) -> Callable[[F], F]:
    """Wrap a tool: log name, arg keys, duration, and outcome — never prompts."""

    def decorator(fn: F) -> F:
        @wraps(fn)
        def sync_wrapper(*args: Any, **kwargs: Any) -> Any:
            arg_keys = sorted(kwargs.keys())
            started = time.perf_counter()
            try:
                result = fn(*args, **kwargs)
            except HTTPException as exc:
                elapsed_ms = (time.perf_counter() - started) * 1000
                logger.info(
                    "mcp_tool tool=%s status=http_error http_status=%s arg_keys=%s duration_ms=%.1f",
                    tool_name,
                    exc.status_code,
                    arg_keys,
                    elapsed_ms,
                )
                raise ToolError(_http_detail(exc)) from exc
            except ToolError:
                elapsed_ms = (time.perf_counter() - started) * 1000
                logger.info(
                    "mcp_tool tool=%s status=tool_error arg_keys=%s duration_ms=%.1f",
                    tool_name,
                    arg_keys,
                    elapsed_ms,
                )
                raise
            except Exception:
                elapsed_ms = (time.perf_counter() - started) * 1000
                logger.exception(
                    "mcp_tool tool=%s status=crash arg_keys=%s duration_ms=%.1f",
                    tool_name,
                    arg_keys,
                    elapsed_ms,
                )
                raise
            else:
                elapsed_ms = (time.perf_counter() - started) * 1000
                logger.info(
                    "mcp_tool tool=%s status=ok arg_keys=%s duration_ms=%.1f",
                    tool_name,
                    arg_keys,
                    elapsed_ms,
                )
                return result

        return sync_wrapper  # type: ignore[return-value]

    return decorator


def _http_detail(exc: HTTPException) -> str:
    detail = exc.detail
    if isinstance(detail, str):
        return detail
    if isinstance(detail, Mapping):
        return str(detail)
    return f"HTTP {exc.status_code}"
