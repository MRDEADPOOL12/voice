from __future__ import annotations

import asyncio
from datetime import datetime, timedelta
from zoneinfo import ZoneInfo, ZoneInfoNotFoundError

import httpx

from app.models import CalendarEventResult, DateHint, LogEntry, TimeHint

_EVENTS_ENDPOINT = "https://www.googleapis.com/calendar/v3/calendars/primary/events"

_TIME_HINT_HOUR: dict[TimeHint, int | None] = {
    TimeHint.MORNING:   8,
    TimeHint.AFTERNOON: 13,
    TimeHint.EVENING:   18,
    TimeHint.NOW:       None,
}

_DATE_OFFSET: dict[DateHint, int] = {
    DateHint.TODAY:              0,
    DateHint.YESTERDAY:         -1,
    DateHint.TOMORROW:           1,
    DateHint.DAY_AFTER_TOMORROW: 2,
}

_EVENT_DURATION = timedelta(minutes=15)


class CalendarService:
    def __init__(self, access_token: str) -> None:
        self._headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type":  "application/json",
        }

    @staticmethod
    def _resolve_timezone(timezone: str) -> ZoneInfo:
        try:
            return ZoneInfo(timezone)
        except (ZoneInfoNotFoundError, KeyError):
            return ZoneInfo("UTC")

    def _build_start(self, entry: LogEntry, timezone: str) -> datetime:
        tz          = self._resolve_timezone(timezone)
        now         = datetime.now(tz)
        day_offset  = _DATE_OFFSET[entry.date_hint]
        target_day  = now + timedelta(days=day_offset)
        hour        = _TIME_HINT_HOUR[entry.time_hint]

        if hour is None:
            if day_offset == 0:
                return now
            return target_day.replace(hour=12, minute=0, second=0, microsecond=0)

        return target_day.replace(hour=hour, minute=0, second=0, microsecond=0)

    def _build_event_body(self, entry: LogEntry, timezone: str) -> dict:
        start = self._build_start(entry, timezone)
        end   = start + _EVENT_DURATION

        return {
            "summary": entry.formatted_title,
            "description": "\n".join([
                "Logged via Voice Life-Logger",
                f"Category: {entry.category.value}",
                f"Detail: {entry.detail}",
            ]),
            "start": {"dateTime": start.isoformat(), "timeZone": timezone},
            "end":   {"dateTime": end.isoformat(),   "timeZone": timezone},
        }

    async def insert_event(self, entry: LogEntry, timezone: str = "UTC") -> CalendarEventResult:
        body = self._build_event_body(entry, timezone)

        async with httpx.AsyncClient(timeout=10.0) as client:
            res = await client.post(_EVENTS_ENDPOINT, headers=self._headers, json=body)

        if not res.is_success:
            raise RuntimeError(f"Calendar insert failed ({res.status_code}): {res.text}")

        data = res.json()
        return CalendarEventResult(id=data["id"], html_link=data["htmlLink"])

    async def insert_all(self, entries: list[LogEntry], timezone: str = "UTC") -> list[CalendarEventResult]:
        return list(await asyncio.gather(*[self.insert_event(e, timezone) for e in entries]))