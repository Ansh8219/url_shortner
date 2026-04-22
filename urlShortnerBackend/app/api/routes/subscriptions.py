from fastapi import APIRouter, status

from app.api.deps import AdminUser, DbSession
from app.models.user_subscription import SubscriptionPlan
from app.schemas.common import StandardSuccess
from app.schemas.subscription import (
    SubscriptionTierCreate,
    SubscriptionTierResponse,
)
from app.services.subscription_tier_service import (
    create_subscription_tier,
    list_subscription_tiers,
)

router = APIRouter()


@router.get("", response_model=StandardSuccess[list[SubscriptionTierResponse]])
async def list_subscriptions(db: DbSession) -> StandardSuccess[list[SubscriptionTierResponse]]:
    rows = await list_subscription_tiers(db)
    return StandardSuccess(
        data=[SubscriptionTierResponse.model_validate(r) for r in rows],
        message="",
    )


@router.post(
    "",
    response_model=StandardSuccess[SubscriptionTierResponse],
    status_code=status.HTTP_201_CREATED,
)
async def create_subscription(
    payload: SubscriptionTierCreate,
    db: DbSession,
    _admin: AdminUser,
) -> StandardSuccess[SubscriptionTierResponse]:
    row = await create_subscription_tier(
        db,
        name=payload.name,
        plan_type=SubscriptionPlan(payload.plan_type.value),
        price=payload.price,
        features=payload.features,
    )
    return StandardSuccess(
        data=SubscriptionTierResponse.model_validate(row),
        message="Subscription tier created.",
    )
