"""The tracker's answers, and what Shelf keeps of them."""

from __future__ import annotations

from typing import Any

import msgspec
import pytest

import shelf.web.app  # noqa: F401  (first, or the imports go in a circle)
from shelf.refresh import feature_tracking
from shelf.refresh.feature_tracking import TRACKERS_PATH, tracking

REPOSITORY = "owner1/repo1"
LIBRARIES = [{
    "name": "Repo", "language": "Python", "status": "Released",
    "repositoryUrl": f"https://github.com/{REPOSITORY}",
}]

FEATURE = {"key": "polls", "title": "Polls"}
COUNTS = {"featureCount": 0, "libraryCount": 0, "implementationCount": 0}


def answer_with(monkeypatch: pytest.MonkeyPatch, features: list[dict], libraries: list[dict]) -> None:
    class Tracker:
        def __init__(self, **_: Any) -> None: ...
        async def __aenter__(self) -> Tracker:
            return self
        async def __aexit__(self, *_: object) -> None: ...
        async def fetch_json(self, path: str, **_: Any) -> tuple[bytes, None]:
            body = {"features": features, **COUNTS} if path == TRACKERS_PATH else {**FEATURE, "libraries": libraries}
            return msgspec.json.encode(body), None

    monkeypatch.setattr(feature_tracking, "HTTPClient", Tracker)


@pytest.mark.parametrize("features", [[], [FEATURE]], ids=["no features", "no libraries"])
async def test_an_empty_answer_keeps_what_was_there(monkeypatch: pytest.MonkeyPatch, features: list[dict]) -> None:
    answer_with(monkeypatch, [FEATURE], LIBRARIES)
    await tracking.refresh()

    answer_with(monkeypatch, features, [])
    with pytest.raises(ValueError):
        await tracking.refresh()

    kept, _ = await tracking.features_for(REPOSITORY)
    assert [item.key for item in kept] == ["polls"]
    assert await tracking.changes_since() == []
