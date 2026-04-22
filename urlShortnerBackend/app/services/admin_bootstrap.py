"""Create or sync the single bootstrap admin from ADMIN_EMAIL / ADMIN_PASSWORD."""

import logging

from sqlalchemy import select, update
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.security import hash_password
from app.models.user import User
from app.services import subscription_service

logger = logging.getLogger(__name__)


async def ensure_bootstrap_admin(session: AsyncSession) -> None:
    raw_email = (settings.admin_email or "").strip()
    raw_password = settings.admin_password or ""

    has_email = bool(raw_email)
    has_password = bool(raw_password.strip())

    if not has_email and not has_password:
        logger.warning(
            "ADMIN_EMAIL and ADMIN_PASSWORD are not set; bootstrap admin is disabled"
        )
        return

    if has_email != has_password:
        logger.error(
            "Bootstrap admin misconfigured: set both ADMIN_EMAIL and ADMIN_PASSWORD "
            "(or leave both unset). Server will start without creating an admin."
        )
        return

    email = raw_email.lower()
    if len(raw_password) < 8:
        logger.error(
            "Bootstrap admin: ADMIN_PASSWORD must be at least 8 characters. "
            "Server will start without creating an admin."
        )
        return

    await session.execute(update(User).values(is_admin=False))

    result = await session.scalars(select(User).where(User.email == email))
    user = result.first()
    pwd_hash = hash_password(raw_password)

    if user is not None:
        user.password_hash = pwd_hash
        user.is_verified = True
        user.is_admin = True
        logger.info(
            "Bootstrap admin: account already exists for %s — "
            "kept as the sole admin (password and flags synced from env).",
            email,
        )
    else:
        user = User(
            email=email,
            password_hash=pwd_hash,
            is_verified=True,
            is_admin=True,
        )
        session.add(user)
        await session.flush()
        logger.info(
            "Bootstrap admin: no account for %s — created a new admin user.",
            email,
        )

    await subscription_service.ensure_active_free_subscription(session, user.id)
