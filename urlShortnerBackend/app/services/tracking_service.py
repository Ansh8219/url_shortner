import logging
from datetime import date, datetime, timedelta, timezone
from uuid import UUID

from fastapi import Request
from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.db.session import AsyncSessionLocal
from app.models.click import Click
from app.models.link import Link

logger = logging.getLogger(__name__)

_ANALYTICS_DAILY_RANGE_DAYS = 30


async def record_click(
    session: AsyncSession,
    *,
    link: Link,
    ip_address: str | None,
    user_agent: str | None,
    referer: str | None,
    country: str | None = None,
) -> Click:
    click = Click(
        link_id=link.id,
        ip_address=ip_address,
        user_agent=user_agent,
        referer=referer,
        country=country,
    )
    session.add(click)
    await session.flush()
    return click


def _client_ip_from_request(request: Request) -> str | None:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return None


async def log_click(link_id: UUID, request: Request) -> None:
    ip = _client_ip_from_request(request)
    user_agent = request.headers.get("user-agent")
    referer = request.headers.get("referer")
    try:
        async with AsyncSessionLocal() as session:
            click = Click(
                link_id=link_id,
                ip_address=ip,
                user_agent=user_agent,
                referer=referer,
            )
            session.add(click)
            await session.commit()
    except Exception as exc:
        logger.error(
            "Failed to log click link_id=%s: %s",
            link_id,
            exc,
            exc_info=True,
        )


def _utc_day(value: datetime | date) -> date:
    if isinstance(value, datetime):
        return value.astimezone(timezone.utc).date()
    return value


async def get_link_analytics(
    session: AsyncSession,
    *,
    link_id: UUID,
) -> tuple[int, list[Click], list[tuple[date, int]]]:
    total = await session.scalar(
        select(func.count(Click.id)).where(Click.link_id == link_id)
    )
    if total is None:
        total = 0
    recent_result = await session.scalars(
        select(Click)
        .where(Click.link_id == link_id)
        .order_by(Click.created_at.desc())
        .limit(10)
    )
    recent = list(recent_result.all())

    cutoff = datetime.now(timezone.utc) - timedelta(days=_ANALYTICS_DAILY_RANGE_DAYS)
    day_bucket = func.date_trunc("day", Click.created_at)
    daily_rows = await session.execute(
        select(day_bucket, func.count(Click.id))
        .where(Click.link_id == link_id, Click.created_at >= cutoff)
        .group_by(day_bucket)
        .order_by(day_bucket),
    )
    clicks_per_day: list[tuple[date, int]] = [
        (_utc_day(day_val), int(cnt)) for day_val, cnt in daily_rows.all()
    ]

    return int(total), recent, clicks_per_day
