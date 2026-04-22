from uuid import UUID

from fastapi import APIRouter, HTTPException, status

from app.api.deps import CurrentUser, DbSession
from app.schemas.common import StandardSuccess
from app.schemas.link import LinkCreate, LinkResponse
from app.services import link_service

router = APIRouter()


@router.post(
    "",
    response_model=StandardSuccess[LinkResponse],
    status_code=status.HTTP_201_CREATED,
)
async def create_link(
    payload: LinkCreate,
    db: DbSession,
    current_user: CurrentUser,
) -> StandardSuccess[LinkResponse]:
    try:
        link = await link_service.create_link(
            db,
            user_id=current_user.id,
            original_url=str(payload.original_url),
        )
    except link_service.LinkLimitExceededError as exc:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Link limit reached for your plan. Upgrade to create more links.",
        ) from exc
    return StandardSuccess(data=LinkResponse.model_validate(link), message="")


@router.get("", response_model=StandardSuccess[list[LinkResponse]])
async def list_links(
    db: DbSession,
    current_user: CurrentUser,
) -> StandardSuccess[list[LinkResponse]]:
    links = await link_service.list_links_for_user(db, current_user.id)
    return StandardSuccess(
        data=[LinkResponse.model_validate(link) for link in links],
        message="",
    )


@router.get("/{link_id}", response_model=StandardSuccess[LinkResponse])
async def get_link(
    link_id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> StandardSuccess[LinkResponse]:
    try:
        link = await link_service.get_link_for_user(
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
    return StandardSuccess(data=LinkResponse.model_validate(link), message="")


@router.delete("/{link_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_link(
    link_id: UUID,
    db: DbSession,
    current_user: CurrentUser,
) -> None:
    try:
        await link_service.delete_link_for_user(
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
