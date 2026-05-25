import json

import pytest

from app.models import Category, TimeHint
from app.services.detector import EntryDetector


def _raw(*entries: dict) -> str:
    return json.dumps(list(entries))


class TestParseResponse:
    def test_single_food_entry(self) -> None:
        raw = _raw({"category": "food", "detail": "chicken salad", "title": "Lunch", "timeHint": "afternoon"})
        entries = EntryDetector.parse_response(raw)

        assert len(entries) == 1
        assert entries[0].category is Category.FOOD
        assert entries[0].detail == "chicken salad"
        assert entries[0].time_hint is TimeHint.AFTERNOON
        assert entries[0].emoji == "🍽️"
        assert "chicken salad" in entries[0].formatted_title

    def test_multi_category_utterance(self) -> None:
        raw = _raw(
            {"category": "food",  "detail": "chicken salad", "title": "Lunch",      "timeHint": "afternoon"},
            {"category": "mood",  "detail": "feeling good",  "title": "Mood check", "timeHint": "now"},
        )
        entries = EntryDetector.parse_response(raw)

        assert len(entries) == 2
        assert {e.category for e in entries} == {Category.FOOD, Category.MOOD}

    def test_empty_array(self) -> None:
        assert EntryDetector.parse_response("[]") == []

    def test_strips_markdown_fences(self) -> None:
        raw = '```json\n[{"category":"exercise","detail":"30 min run","title":"Run","timeHint":"morning"}]\n```'
        entries = EntryDetector.parse_response(raw)

        assert len(entries) == 1
        assert entries[0].category is Category.EXERCISE

    def test_filters_unknown_category(self) -> None:
        raw = _raw(
            {"category": "unknown", "detail": "test", "title": "Test", "timeHint": "now"},
            {"category": "prayer",  "detail": "Fajr", "title": "Fajr", "timeHint": "morning"},
        )
        entries = EntryDetector.parse_response(raw)

        assert len(entries) == 1
        assert entries[0].category is Category.PRAYER

    def test_invalid_time_hint_falls_back_to_now(self) -> None:
        raw = _raw({"category": "expenses", "detail": "40 AED", "title": "Groceries", "timeHint": "midnight"})
        entries = EntryDetector.parse_response(raw)

        assert entries[0].time_hint is TimeHint.NOW

    def test_expenses_entry(self) -> None:
        raw = _raw({"category": "expenses", "detail": "40 AED groceries", "title": "Grocery run", "timeHint": "now"})
        entries = EntryDetector.parse_response(raw)

        assert entries[0].category is Category.EXPENSES
        assert "💸" in entries[0].formatted_title

    def test_raises_on_invalid_json(self) -> None:
        with pytest.raises(Exception):
            EntryDetector.parse_response("not json at all")

    def test_raises_when_not_array(self) -> None:
        with pytest.raises(ValueError, match="Expected a JSON array"):
            EntryDetector.parse_response('{"category": "food"}')

    def test_all_six_categories_parse(self) -> None:
        categories = ["food", "mood", "meds", "exercise", "prayer", "expenses"]
        raw = _raw(*[
            {"category": c, "detail": f"detail for {c}", "title": c.capitalize(), "timeHint": "now"}
            for c in categories
        ])
        entries = EntryDetector.parse_response(raw)

        assert len(entries) == 6
        assert {e.category.value for e in entries} == set(categories)
