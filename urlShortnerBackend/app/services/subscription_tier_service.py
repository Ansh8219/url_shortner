from decimal import Decimal
from typing import Any

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.subscription_tier import SubscriptionTier
from app.models.user_subscription import SubscriptionPlan


async def list_subscription_tiers(session: AsyncSession) -> list[SubscriptionTier]:
    result = await session.scalars(
        select(SubscriptionTier).order_by(SubscriptionTier.created_at.desc()),
    )
    return list(result.all())


async def create_subscription_tier(
    session: AsyncSession,
    *,
    name: str,
    plan_type: SubscriptionPlan,
    price: Decimal | None,
    features: dict[str, Any],
) -> SubscriptionTier:
    row = SubscriptionTier(
        name=name,
        plan_type=plan_type,
        price=price,
        features=dict(features),
    )
    session.add(row)
    await session.flush()
    await session.refresh(row)
    return row
