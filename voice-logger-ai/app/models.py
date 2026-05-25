from __future__ import annotations

from enum import Enum

from pydantic import BaseModel, ConfigDict, Field
from pydantic.alias_generators import to_camel


class _CamelModel(BaseModel):
    model_config = ConfigDict(alias_generator=to_camel, populate_by_name=True)


class Category(str, Enum):
    FOOD     = "food"
    MOOD     = "mood"
    MEDS     = "meds"
    EXERCISE = "exercise"
    PRAYER   = "prayer"
    EXPENSES = "expenses"


class TimeHint(str, Enum):
    MORNING   = "morning"
    AFTERNOON = "afternoon"
    EVENING   = "evening"
    NOW       = "now"


class DateHint(str, Enum):
    TODAY              = "today"
    YESTERDAY          = "yesterday"
    TOMORROW           = "tomorrow"
    DAY_AFTER_TOMORROW = "day_after_tomorrow"


class LogEntry(_CamelModel):
    category:        Category
    detail:          str
    title:           str
    time_hint:       TimeHint
    date_hint:       DateHint
    emoji:           str
    formatted_title: str


class CalendarEventResult(_CamelModel):
    id:        str
    html_link: str


class LogResult(_CamelModel):
    entry: LogEntry
    event: CalendarEventResult


class WebhookRequest(BaseModel):
    transcript:   str
    access_token: str
    timezone:     str = Field(default="UTC")


class WebhookResponse(_CamelModel):
    raw_transcript: str
    results:        list[LogResult] = Field(default_factory=list)