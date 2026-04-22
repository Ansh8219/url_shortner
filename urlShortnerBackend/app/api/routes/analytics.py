import logging
from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DbSession
from app.schemas.analytics import ClickSummary, ClicksPerDay, LinkAnalyticsResponse
from app.schemas.common import StandardSuccess
from app.services import link_service, tracking_service

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get(
    "/{link_id}/analytics",
    response_model=StandardSuccess[LinkAnalyticsResponse],
)
async def link_analytics(
    link_id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> StandardSuccess[LinkAnalyticsResponse]:
    try:
        await link_service.get_link_for_user(
            db,
            user_id=current_user.id,
            link_id=link_id,
        )
    except link_service.LinkNotFoundError as exc:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Link not found",
        ) from exc
    except link_service.LinkForbiddenError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Forbidden",
        ) from exc
    total, recent, daily = await tracking_service.get_link_analytics(db, link_id=link_id)
    logger.info("Analytics fetched link_id=%s total_clicks=%s", link_id, total)
    return StandardSuccess(
        data=LinkAnalyticsResponse(
            total_clicks=total,
            recent_clicks=[ClickSummary.model_validate(c) for c in recent],
            clicks_per_day=[ClicksPerDay(day=d, count=c) for d, c in daily],
        ),
        message="",
    )
