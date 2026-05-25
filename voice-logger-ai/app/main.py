from __future__ import annotations

import os
from contextlib import asynccontextmanager

from dotenv import load_dotenv
load_dotenv()
from typing import AsyncIterator

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import webhook_router

@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    yield
def create_app() -> FastAPI:
    app = FastAPI(
        title="Voice Life-Logger — AI Service",
        description="Webhook service that classifies voice transcripts and logs to Google Calendar.",
        version="1.0.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=[os.getenv("FRONTEND_URL", "http://localhost:3000")],
        allow_methods=["POST", "GET"],
        allow_headers=["*"],
    )

    app.include_router(webhook_router)

    @app.get("/health", tags=["ops"])
    async def health() -> dict:
        return {"status": "ok"}

    return app


app = create_app()
