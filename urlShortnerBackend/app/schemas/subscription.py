from datetime import datetime
from decimal import Decimal
from enum import Enum
from typing import Any
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field


class SubscriptionPlanPublic(str, Enum):
    FREE = "FREE"
    PRO = "PRO"


class SubscriptionTierCreate(BaseModel):
    """Create a catalog subscription tier (admin). Does not assign users."""

    name: str = Field(min_length=1, max_length=200)
    plan_type: SubscriptionPlanPublic
    price: Decimal | None = Field(
        default=None,
        description="Amount in your main currency; omit or null for free tiers.",
    )
    features: dict[str, Any] = Field(
        default_factory=dict,
        description="JSON object describing limits, flags, marketing copy, etc.",
    )


class SubscriptionTierResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    plan_type: str
    price: Decimal | None
    features: dict[str, Any]
    created_at: datetime
