"""Joining and leaving the preview version, and the feedback people send from it."""

from __future__ import annotations

from typing import Annotated, Literal

import msgspec
from litestar import Controller, Request, post
from litestar.connection import ASGIConnection
from litestar.datastructures import Cookie
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotFoundException, ValidationException
from litestar.handlers.base import BaseRouteHandler
from litestar.params import Body
from litestar.response import Response

from shelf.db.database import database
from shelf.web import events, preview
from shelf.web.controllers.common import HEADERS, is_owner
from shelf.web.controllers.reviews import require_same_origin


class OfferEvent(msgspec.Struct):
    event: Literal["shown", "dismissed", "opted_out"]


class Feedback(msgspec.Struct):
    moment: str
    answer: str = ""
    message: str = ""


def require_offer(_: ASGIConnection, __: BaseRouteHandler) -> None:
    if preview.mode() != "offer":
        raise NotFoundException()


def require_preview(_: ASGIConnection, __: BaseRouteHandler) -> None:
    """On either side: a reason for leaving arrives when the cookie already chooses the live version."""
    if not preview.mode():
        raise NotFoundException()


async def record(event: str) -> None:
    async with database.suggestions_transaction() as conn:
        await conn.execute("INSERT INTO preview_events (event) VALUES (?)", (event,))


def switched(value: str, age: int) -> Response[None]:
    # The offer's script reads the cookie, so it isn't HttpOnly. It says nothing about the visitor.
    cookie = Cookie(preview.COOKIE, value=value, path="/", max_age=age, secure=True, samesite="lax")
    return Response(None, status_code=204, headers=HEADERS, cookies=[cookie])


class PreviewController(Controller):
    path = "/preview"

    @post("/join", status_code=204, request_max_body_size=1024, guards=[require_offer])
    async def join(self, request: Request) -> Response[None]:
        require_same_origin(request)
        if not is_owner(request):
            await record("joined")
        return switched("1", preview.COOKIE_AGE)

    @post("/leave", status_code=204, request_max_body_size=1024)
    async def leave(self, request: Request) -> Response[None]:
        require_same_origin(request)
        if not is_owner(request):
            await record("left")
        return switched("", 0)

    @post("/events", status_code=204, request_max_body_size=1024, guards=[require_offer])
    async def event(
        self, request: Request, data: Annotated[OfferEvent, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        await record(data.event)
        return Response(None, status_code=204, headers=HEADERS)

    @post("/feedback", status_code=204, request_max_body_size=16_384, guards=[require_preview])
    async def feedback(
        self, request: Request, data: Annotated[Feedback, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        message = data.message.strip()
        if not preview.accepts(data.moment, data.answer, message):
            raise ValidationException("This feedback can’t be sent.")
        async with database.suggestions_transaction() as conn:
            await conn.execute(
                "INSERT INTO preview_feedback (moment, answer, message) VALUES (?, ?, ?)",
                (data.moment, data.answer, message),
            )
        question, answers = preview.MOMENTS[data.moment]
        events.log(
            "Preview feedback", request=request, emoji="🧪", question=question,
            answer=answers.get(data.answer), body=message,
        )
        return Response(None, status_code=204, headers=HEADERS)
