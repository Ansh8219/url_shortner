import logging
import uuid

from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.redis import redis_delete
from app.models.link import Link
from app.models.user_subscription import SubscriptionPlan
from app.services import subscription_service
from app.utils.shortener import generate_short_code

logger = logging.getLogger(__name__)


class LinkNotFoundError(Exception):
    pass


class LinkForbiddenError(Exception):
    pass


class LinkLimitExceededError(Exception):
    """FREE plan link quota exceeded."""


async def create_link(
    session: AsyncSession,
    *,
    user_id: uuid.UUID,
    original_url: str,
) -> Link:
    plan = await subscription_service.get_effective_plan(session, user_id)
    if plan == SubscriptionPlan.FREE:
        n = await session.scalar(
            select(func.count(Link.id)).where(Link.user_id == user_id),
        )
        if int(n or 0) >= settings.free_plan_link_limit:
            raise LinkLimitExceededError()

    for _ in range(32):
        short_code = generate_short_code()
        link = Link(
            user_id=user_id,
            original_url=original_url,
            short_code=short_code,
        )
        try:
            async with session.begin_nested():
                session.add(link)
                await session.flush()
            logger.info(
                "Link created link_id=%s short_code=%s user_id=%s",
                link.id,
                link.short_code,
                user_id,
            )
            return link
        except IntegrityError:
            continue
    logger.error("Could not allocate a unique short code for user_id=%s", user_id)
    raise RuntimeError("Could not allocate a unique short code")


async def list_links_for_user(
    session: AsyncSession,
    user_id: uuid.UUID,
) -> list[Link]:
    result = await session.execute(
        select(Link).where(Link.user_id == user_id).order_by(Link.created_at.desc())
    )
    return list(result.scalars().all())


async def get_link_for_user(
    session: AsyncSession,
    *,
    link_id: uuid.UUID,
    user_id: uuid.UUID,
) -> Link:
    result = await session.execute(select(Link).where(Link.id == link_id))
    link = result.scalar_one_or_none()
    if link is None:
        raise LinkNotFoundError()
    if link.user_id != user_id:
        raise LinkForbiddenError()
    return link


async def get_link_by_short_code(session: AsyncSession, short_code: str) -> Link | None:
    result = await session.execute(select(Link).where(Link.short_code == short_code))
    return result.scalar_one_or_none()


async def delete_link_for_user(
    session: AsyncSession,
    *,
    link_id: uuid.UUID,
    user_id: uuid.UUID,
) -> None:
    link = await get_link_for_user(session, link_id=link_id, user_id=user_id)
    short_code = link.short_code
    await session.delete(link)
    await session.flush()
    try:
        await redis_delete(f"url:{short_code}")
    except Exception:
        logger.warning("Redis cache delete failed short_code=%s", short_code)
