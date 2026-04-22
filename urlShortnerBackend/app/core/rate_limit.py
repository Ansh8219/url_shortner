import logging

from app.core.config import settings
from app.core.redis import redis_incr_fixed_window

logger = logging.getLogger(__name__)


async def is_allowed(ip: str | None) -> bool:
    """Fixed-window limit per IP using Redis. Allows all requests if Redis is unavailable."""
    if ip is None or not str(ip).strip():
        logger.info("Redirect rate limit skipped: missing or empty client IP")
        return True

    key = f"rl:{ip.strip()}"
    count = await redis_incr_fixed_window(key, settings.redirect_rate_limit_window_seconds)
    if count is None:
        logger.info("Redirect rate limit skipped: Redis unavailable, allowing request")
        return True
    return count <= settings.redirect_rate_limit_max
