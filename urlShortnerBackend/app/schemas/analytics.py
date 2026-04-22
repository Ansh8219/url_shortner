from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class ClickSummary(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    link_id: UUID
    ip_address: str | None
    user_agent: str | None
    referer: str | None
    country: str | None
    created_at: datetime


class ClicksPerDay(BaseModel):
    day: date
    count: int


class LinkAnalyticsResponse(BaseModel):
    total_clicks: int
    recent_clicks: list[ClickSummary]
    clicks_per_day: list[ClicksPerDay]
