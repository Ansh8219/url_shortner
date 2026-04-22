"""Async Redis client and thin get/set/delete helpers (optional when REDIS_URL unset)."""

from __future__ import annotations

import logging
from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from redis.asyncio import Redis

logger = logging.getLogger(__name__)

_client: Redis | None = None


async def connect(url: str) -> None:
    global _client
    if _client is not None:
        return
    import redis.asyncio as redis

    _client = redis.from_url(url, decode_responses=True)
    await _client.ping()
    logger.info("Redis connected")


async def close() -> None:
    global _client
    if _client is None:
        return
    await _client.aclose()
    _client = None
    logger.info("Redis connection closed")


async def redis_get(key: str) -> str | None:
    if _client is None:
        return None
    return await _client.get(key)


async def redis_set(key: str, value: str, *, ex: int | None = None) -> None:
    if _client is None:
        return
    await _client.set(key, value, ex=ex)


async def redis_delete(key: str) -> int:
    if _client is None:
        return 0
    return int(await _client.delete(key))


async def redis_incr_fixed_window(key: str, window_seconds: int) -> int | None:
    """INCR then EXPIRE on first hit in the window. Returns new count, or None if Redis is unavailable."""
    if _client is None:
        return None
    try:
        count = await _client.incr(key)
        if count == 1:
            await _client.expire(key, window_seconds)
        return int(count)
    except Exception as exc:
        logger.warning("Redis rate-limit incr failed key=%s: %s", key, exc)
        return None
