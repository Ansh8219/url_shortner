from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class UserCreate(BaseModel):
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class UserLogin(BaseModel):
    email: EmailStr
    password: str = Field(min_length=1, max_length=128)


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    email: str
    created_at: datetime
    is_verified: bool
    is_admin: bool = False


class RegisterPendingData(BaseModel):
    """Returned after signup; account exists but is not verified until OTP succeeds."""

    id: UUID
    email: str
    otp_valid_for_seconds: int = 300


class AuthSuccessData(BaseModel):
    """Returned after OTP verification (and optionally login) — token plus profile."""

    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class VerifyOtpRequest(BaseModel):
    email: EmailStr
    otp: str = Field(min_length=4, max_length=4, pattern=r"^\d{4}$")


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
