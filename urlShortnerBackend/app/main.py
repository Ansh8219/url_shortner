import logging
from contextlib import asynccontextmanager

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.api.routes import analytics, auth, links, redirect, subscriptions
from app.core import redis as redis_core
from app.core.config import settings
from app.db.session import AsyncSessionLocal
from app.services.admin_bootstrap import ensure_bootstrap_admin

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s %(levelname)s [%(name)s] %(message)s",
)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    if settings.redis_url:
        await redis_core.connect(settings.redis_url)
    else:
        logger.warning("REDIS_URL not set; Redis helpers are no-ops")
    try:
        async with AsyncSessionLocal() as session:
            try:
                await ensure_bootstrap_admin(session)
                await session.commit()
            except Exception:
                await session.rollback()
                raise
    except Exception:
        logger.exception(
            "Bootstrap admin failed; API will continue without applying admin changes"
        )
    logger.info("Application startup: URL Shortener API ready")
    yield
    await redis_core.close()
    logger.info("Application shutdown")


app = FastAPI(
    title="URL Shortener API",
    version="1.0.0",
    lifespan=lifespan,
)


@app.exception_handler(HTTPException)
async def http_exception_handler(_request, exc: HTTPException) -> JSONResponse:
    detail = exc.detail
    message = detail if isinstance(detail, str) else str(detail)
    return JSONResponse(
        status_code=exc.status_code,
        content={"success": False, "message": message},
        headers=getattr(exc, "headers", None),
    )


@app.exception_handler(Exception)
async def global_exception_handler(_request, exc: Exception) -> JSONResponse:
    logger.exception("Unhandled error: %s", exc)
    return JSONResponse(
        status_code=500,
        content={"success": False, "message": str(exc)},
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
async def health() -> dict[str, str]:
    return {"status": "ok"}


app.include_router(auth.router, prefix="/auth", tags=["auth"])
app.include_router(
    subscriptions.router,
    prefix="/subscriptions",
    tags=["subscriptions"],
)
app.include_router(analytics.router, prefix="/links", tags=["analytics"])
app.include_router(links.router, prefix="/links", tags=["links"])
app.include_router(redirect.router, tags=["redirect"])
