from __future__ import annotations

import os
import secrets
from functools import lru_cache

from dotenv import load_dotenv
load_dotenv()

from fastapi import APIRouter, Depends, Header, HTTPException, status

from app.models import LogResult, WebhookRequest, WebhookResponse
from app.services import CalendarService, EntryDetector

router = APIRouter(prefix="/webhook", tags=["webhook"])


@lru_cache(maxsize=1)
def _get_detector() -> EntryDetector:
    return EntryDetector()


def _verify_secret(x_webhook_secret: str = Header(..., alias="X-Webhook-Secret")) -> None:
    expected = os.getenv("WEBHOOK_SECRET", "")
    if not expected or not secrets.compare_digest(x_webhook_secret, expected):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or missing webhook secret.")


@router.post("/log", response_model=WebhookResponse, response_model_by_alias=True, status_code=status.HTTP_200_OK)
async def log_entry(body: WebhookRequest, _: None = Depends(_verify_secret)) -> WebhookResponse:
    if not body.transcript.strip():
        raise HTTPException(status_code=status.HTTP_400_BAD_REQUEST, detail="transcript must not be empty.")

    detector = _get_detector()
    entries  = await detector.detect(body.transcript)

    if not entries:
        return WebhookResponse(raw_transcript=body.transcript, results=[])

    calendar = CalendarService(body.access_token)
    events   = await calendar.insert_all(entries, body.timezone)

    return WebhookResponse(
        raw_transcript=body.transcript,
        results=[LogResult(entry=e, event=ev) for e, ev in zip(entries, events)],
    )
