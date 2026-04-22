import logging
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, status
from sqlalchemy import select, update
from sqlalchemy.exc import IntegrityError

from app.api.deps import DbSession
from app.core.security import create_access_token, hash_password, verify_password
from app.models.signup_otp import SignupOtp
from app.models.user import User
from app.schemas.common import StandardSuccess
from app.services import subscription_service
from app.schemas.user import (
    AuthSuccessData,
    RegisterPendingData,
    Token,
    UserCreate,
    UserLogin,
    UserResponse,
    VerifyOtpRequest,
)

logger = logging.getLogger(__name__)

router = APIRouter()

# Dev/static OTP; replace with generated + email/SMS later.
STATIC_SIGNUP_OTP = "0420"
OTP_TTL_MINUTES = 5


async def _expire_pending_otps_for_user(db: DbSession, user_id) -> None:
    await db.execute(
        update(SignupOtp)
        .where(SignupOtp.user_id == user_id, SignupOtp.status == "pending")
        .values(status="expired")
    )


async def _insert_pending_otp(db: DbSession, user_id) -> None:
    now = datetime.now(timezone.utc)
    row = SignupOtp(
        user_id=user_id,
        otp_code=STATIC_SIGNUP_OTP,
        expires_at=now + timedelta(minutes=OTP_TTL_MINUTES),
        status="pending",
    )
    db.add(row)


@router.post(
    "/register",
    response_model=StandardSuccess[RegisterPendingData],
    status_code=status.HTTP_201_CREATED,
)
async def register(
    payload: UserCreate,
    db: DbSession,
) -> StandardSuccess[RegisterPendingData]:
    email = payload.email.lower()
    result = await db.scalars(select(User).where(User.email == email))
    existing = result.first()

    if existing is not None:
        if existing.is_verified:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail="Email already registered",
            )
        existing.password_hash = hash_password(payload.password)
        await _expire_pending_otps_for_user(db, existing.id)
        await _insert_pending_otp(db, existing.id)
        await subscription_service.ensure_active_free_subscription(db, existing.id)
        await db.commit()
        logger.info("Signup OTP reissued for unverified user id=%s", existing.id)
        return StandardSuccess(
            data=RegisterPendingData(
                id=existing.id,
                email=email,
                otp_valid_for_seconds=OTP_TTL_MINUTES * 60,
            ),
            message="A new OTP has been sent (valid for 5 minutes).",
        )

    user = User(
        email=email,
        password_hash=hash_password(payload.password),
        is_verified=False,
    )
    db.add(user)
    try:
        await db.flush()
    except IntegrityError as exc:
        logger.warning("Register conflict email=%s", email)
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email already registered",
        ) from exc

    await _insert_pending_otp(db, user.id)
    await subscription_service.ensure_active_free_subscription(db, user.id)
    await db.commit()
    logger.info("User pending verification id=%s", user.id)
    return StandardSuccess(
        data=RegisterPendingData(
            id=user.id,
            email=email,
            otp_valid_for_seconds=OTP_TTL_MINUTES * 60,
        ),
        message="Account created. Check your email for the OTP (valid for 5 minutes).",
    )


@router.post("/verify-otp", response_model=StandardSuccess[AuthSuccessData])
async def verify_otp(
    payload: VerifyOtpRequest,
    db: DbSession,
) -> StandardSuccess[AuthSuccessData]:
    email = payload.email.lower()
    result = await db.scalars(select(User).where(User.email == email))
    user = result.first()
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="User not found",
        )
    if user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Account already verified",
        )

    now = datetime.now(timezone.utc)
    otp_result = await db.scalars(
        select(SignupOtp)
        .where(
            SignupOtp.user_id == user.id,
            SignupOtp.status == "pending",
            SignupOtp.expires_at > now,
        )
        .order_by(SignupOtp.created_at.desc())
    )
    otp_row = otp_result.first()
    if otp_row is None:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="No valid OTP or OTP expired",
        )

    if payload.otp != otp_row.otp_code:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid OTP",
        )

    await _expire_pending_otps_for_user(db, user.id)
    otp_row.status = "verified"
    user.is_verified = True
    await subscription_service.ensure_active_free_subscription(db, user.id)
    await db.commit()
    await db.refresh(user)

    token = create_access_token(user.id)
    logger.info("User verified id=%s", user.id)
    return StandardSuccess(
        data=AuthSuccessData(
            access_token=token,
            user=UserResponse.model_validate(user),
        ),
        message="Account verified successfully. You are logged in.",
    )


@router.post("/login", response_model=StandardSuccess[Token])
async def login(payload: UserLogin, db: DbSession) -> StandardSuccess[Token]:
    result = await db.scalars(select(User).where(User.email == payload.email.lower()))
    user = result.first()
    if user is None or not verify_password(payload.password, user.password_hash):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Incorrect email or password",
        )
    if not user.is_verified:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Verify your email with OTP before logging in",
        )
    token = create_access_token(user.id)
    logger.info("User login id=%s", user.id)
    return StandardSuccess(data=Token(access_token=token), message="")
