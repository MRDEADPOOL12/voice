from __future__ import annotations

import json
import re
from typing import Any

from openai import AsyncOpenAI

from app.models import Category, DateHint, LogEntry, TimeHint

_CATEGORY_META: dict[Category, dict[str, str]] = {
    Category.FOOD:     {"emoji": "🍽️", "label": "Food"},
    Category.MOOD:     {"emoji": "😊", "label": "Mood"},
    Category.MEDS:     {"emoji": "💊", "label": "Meds"},
    Category.EXERCISE: {"emoji": "🏃", "label": "Exercise"},
    Category.PRAYER:   {"emoji": "🤲", "label": "Prayer"},
    Category.EXPENSES: {"emoji": "💸", "label": "Expense"},
}

_VALID_CATEGORIES: frozenset[str] = frozenset(c.value for c in Category)
_VALID_TIME_HINTS: frozenset[str] = frozenset(h.value for h in TimeHint)
_VALID_DATE_HINTS: frozenset[str] = frozenset(d.value for d in DateHint)

_SYSTEM_PROMPT = """You are a life-log classifier. Extract structured entries from spoken input.

Return ONLY this JSON structure:
{"entries": []}

Each object inside entries:
{
  "category": "food" | "mood" | "meds" | "exercise" | "prayer" | "expenses",
  "detail":   "<concise extracted detail>",
  "title":    "<3-5 word calendar-ready title, no emoji>",
  "timeHint": "morning" | "afternoon" | "evening" | "now",
  "dateHint": "today" | "yesterday" | "tomorrow" | "day_after_tomorrow"
}

Rules:
- One object per distinct loggable event.
- If nothing loggable is detected, return {"entries": []}.
- dateHint defaults to "today" unless the user says yesterday/tomorrow/day after tomorrow.
- timeHint defaults to "now" when time is not implied.
- Expenses: include amount + currency in detail.
- Meds: one entry per distinct medication unless taken as a single action.
- Food: collapse same-meal items into one entry; split only if clearly different meals.
- Works in any language — detect category from meaning, not just English keywords."""


class EntryDetector:
    def __init__(self, client: AsyncOpenAI | None = None) -> None:
        self._client = client or AsyncOpenAI()

    async def detect(self, transcript: str) -> list[LogEntry]:
        response = await self._client.chat.completions.create(
            model="gpt-4o",
            temperature=0,
            response_format={"type": "json_object"},
            messages=[
                {"role": "system", "content": _SYSTEM_PROMPT},
                {"role": "user",   "content": transcript.strip()},
            ],
        )

        raw = response.choices[0].message.content or '{"entries": []}'
        return EntryDetector.parse_response(raw)

    @staticmethod
    def parse_response(raw: str) -> list[LogEntry]:
        cleaned = re.sub(r"^```(?:json)?\s*", "", raw.strip(), flags=re.IGNORECASE)
        cleaned = re.sub(r"\s*```$", "", cleaned).strip()

        parsed: Any = json.loads(cleaned)

        if isinstance(parsed, list):
            detections = parsed
        elif isinstance(parsed, dict):
            detections = parsed.get("entries", [])
        else:
            raise ValueError(f"Unexpected response type: {type(parsed).__name__}")

        entries: list[LogEntry] = []

        for item in detections:
            category_val: str = item.get("category", "")
            if category_val not in _VALID_CATEGORIES:
                continue

            time_hint_val: str = item.get("timeHint", "now")
            if time_hint_val not in _VALID_TIME_HINTS:
                time_hint_val = "now"

            date_hint_val: str = item.get("dateHint", "today")
            if date_hint_val not in _VALID_DATE_HINTS:
                date_hint_val = "today"

            category = Category(category_val)
            meta     = _CATEGORY_META[category]

            entries.append(
                LogEntry(
                    category=category,
                    detail=item["detail"],
                    title=item["title"],
                    time_hint=TimeHint(time_hint_val),
                    date_hint=DateHint(date_hint_val),
                    emoji=meta["emoji"],
                    formatted_title=f"{meta['emoji']} {meta['label']} — {item['detail']}",
                )
            )

        return entries