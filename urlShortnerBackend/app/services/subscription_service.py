"""User subscription helpers (FREE / PRO; no payment integration)."""

from datetime import datetime, timezone
from uuid import UUID

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user_subscription import SubscriptionPlan, UserSubscription


async def get_user_subscription(
    session: AsyncSession,
    user_id: UUID,
) -> UserSubscription | None:
    """Active subscription for the user, if any (most recent by start_date)."""
    result = await session.scalars(
        select(UserSubscription)
        .where(
            UserSubscription.user_id == user_id,
            UserSubscription.is_active.is_(True),
        )
        .order_by(UserSubscription.start_date.desc())
        .limit(1),
    )
    return result.first()


async def get_effective_plan(
    session: AsyncSession,
    user_id: UUID,
) -> SubscriptionPlan:
    """Plan for limits and gating; defaults to FREE when no active row."""
    sub = await get_user_subscription(session, user_id)
    if sub is None:
        return SubscriptionPlan.FREE
    return sub.plan_type


async def user_is_on_free_plan(session: AsyncSession, user_id: UUID) -> bool:
    return await get_effective_plan(session, user_id) == SubscriptionPlan.FREE


async def user_is_on_pro_plan(session: AsyncSession, user_id: UUID) -> bool:
    return await get_effective_plan(session, user_id) == SubscriptionPlan.PRO


async def ensure_active_free_subscription(session: AsyncSession, user_id: UUID) -> None:
    """Create a FREE active subscription if the user has none (idempotent)."""
    if await get_user_subscription(session, user_id) is not None:
        return
    session.add(
        UserSubscription(
            user_id=user_id,
            plan_type=SubscriptionPlan.FREE,
            start_date=datetime.now(timezone.utc),
            end_date=None,
            is_active=True,
        ),
    )
