import ssl
from pathlib import Path
from urllib.parse import parse_qsl, urlencode, urlparse, urlunparse

from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

# Repo root (app/core/config.py -> app/core -> app -> project root); stable even if cwd is e.g. scripts/
_PROJECT_ROOT = Path(__file__).resolve().parent.parent.parent


def _normalize_asyncpg_database_url(url: str) -> tuple[str, dict]:
    """Strip libpq sslmode from URL; asyncpg.connect() does not accept sslmode."""
    parsed = urlparse(url)
    if "asyncpg" not in parsed.scheme:
        return url, {}

    pairs = parse_qsl(parsed.query, keep_blank_values=True)
    sslmode: str | None = None
    rest: list[tuple[str, str]] = []
    for k, v in pairs:
        if k.lower() == "sslmode":
            sslmode = (v or "prefer").lower()
        else:
            rest.append((k, v))

    clean = urlunparse(
        parsed._replace(query=urlencode(rest) if rest else "")
    )

    connect_args: dict = {}
    if sslmode in ("require", "verify-ca", "verify-full"):
        if sslmode == "require":
            connect_args["ssl"] = True
        else:
            connect_args["ssl"] = ssl.create_default_context()

    return clean, connect_args


class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=str(_PROJECT_ROOT / ".env"),
        env_file_encoding="utf-8",
        extra="ignore",
    )

    database_url: str = Field(validation_alias="DATABASE_URL")
    database_connect_args: dict = Field(default_factory=dict, exclude=True)
    secret_key: str = Field(validation_alias="SECRET_KEY")
    algorithm: str = Field(default="HS256", validation_alias="ALGORITHM")
    access_token_expire_minutes: int = Field(
        default=60, validation_alias="ACCESS_TOKEN_EXPIRE_MINUTES"
    )
    redis_url: str | None = Field(default=None, validation_alias="REDIS_URL")
    redirect_rate_limit_max: int = Field(
        default=60, validation_alias="REDIRECT_RATE_LIMIT_MAX"
    )
    redirect_rate_limit_window_seconds: int = Field(
        default=60, validation_alias="REDIRECT_RATE_LIMIT_WINDOW_SECONDS"
    )
    redirect_cache_ttl_seconds: int = Field(
        default=86400, validation_alias="REDIRECT_CACHE_TTL_SECONDS"
    )
    free_plan_link_limit: int = Field(
        default=10, validation_alias="FREE_PLAN_LINK_LIMIT"
    )
    admin_email: str | None = Field(default=None, validation_alias="ADMIN_EMAIL")
    admin_password: str | None = Field(default=None, validation_alias="ADMIN_PASSWORD")

    @model_validator(mode="after")
    def _normalize_database_url(self) -> "Settings":
        clean_url, connect_args = _normalize_asyncpg_database_url(self.database_url)
        self.database_url = clean_url
        self.database_connect_args = connect_args
        return self


settings = Settings()
