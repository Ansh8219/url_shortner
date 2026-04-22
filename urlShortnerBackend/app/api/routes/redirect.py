import json
from uuid import UUID

from fastapi import APIRouter, BackgroundTasks, HTTPException, Request, status
from fastapi.responses import RedirectResponse

from app.api.deps import DbSession
from app.core.config import settings
from app.core.rate_limit import is_allowed
from app.core.redis import redis_get, redis_set
from app.services import link_service, tracking_service

router = APIRouter()


def _client_ip(request: Request) -> str | None:
    forwarded = request.headers.get("x-forwarded-for")
    if forwarded:
        return forwarded.split(",")[0].strip()
    if request.client:
        return request.client.host
    return None


@router.get("/{short_code}")
async def redirect_by_short_code(
    short_code: str,
    request: Request,
    background_tasks: BackgroundTasks,
    db: DbSession,
) -> RedirectResponse:
    client_ip = _client_ip(request)
    if not await is_allowed(client_ip):
        raise HTTPException(
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
            detail="Too many requests",
        )

    cache_key = f"url:{short_code}"
    original_url: str | None = None
    link_id: UUID | None = None

    try:
        cached = await redis_get(cache_key)
        if cached:
            payload = json.loads(cached)
            original_url = payload["original_url"]
            link_id = UUID(payload["link_id"])
    except Exception:
        original_url = None
        link_id = None

    if original_url is None or link_id is None:
        link = await link_service.get_link_by_short_code(db, short_code)
        if link is None:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Link not found",
            )
        original_url = link.original_url
        link_id = link.id
        try:
            await redis_set(
                cache_key,
                json.dumps(
                    {"original_url": original_url, "link_id": str(link_id)},
                ),
                ex=settings.redirect_cache_ttl_seconds,
            )
        except Exception:
            pass

    background_tasks.add_task(
        tracking_service.log_click,
        link_id=link_id,
        request=request,
    )

    return RedirectResponse(
        url=original_url,
        status_code=status.HTTP_302_FOUND,
    )
