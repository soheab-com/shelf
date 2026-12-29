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


async def keep(moment: str, answer: str, message: str) -> int:
    async with database.suggestions_transaction() as conn:
        row = await conn.fetchone(
            "INSERT INTO preview_feedback (moment, answer, message) VALUES (?, ?, ?) RETURNING id", (moment, answer, message))
    return row[0]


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
        mine = is_owner(request)
        assigned = request.cookies.get(preview.GROUP_COOKIE) == "current"
        if not mine:
            await record("joined")
            if assigned:
                await record("joined_assigned")
        events.log("Switched to the new Shelf" + " (you)" * mine, request=request, emoji="✨", colour=events.GREEN)
        return switched("1", preview.COOKIE_AGE)

    @post("/leave", status_code=204, request_max_body_size=32_768)
    async def leave(self, request: Request) -> Response[None]:
        """Takes a reason and the pages they opened along, but nothing in those can keep someone here."""
        require_same_origin(request)
        form = await request.form()
        answer, message, sent = (str(form.get(name) or "").strip() for name in ("answer", "message", "visited"))
        if not preview.accepts("leaving", answer, message):
            answer = message = ""
        mine = is_owner(request)
        assigned = request.cookies.get(preview.GROUP_COOKIE) == "new"
        if not mine:
            await record("left")
            if assigned:
                await record("left_assigned")
            if answer:
                await keep("leaving", answer, message)
        events.log(
            "Switched back to the current Shelf" + (" (you)" if mine else ", got the new one on their first visit" if assigned else ""), request=request, emoji="↩️", colour=events.YELLOW,
            reason=preview.MOMENTS["leaving"][1].get(answer), pages=preview.describe(preview.visited(sent)), body=message,
        )
        return switched("", 0)

    @post("/events", status_code=204, request_max_body_size=1024, guards=[require_offer])
    async def event(
        self, request: Request, data: Annotated[OfferEvent, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        if not is_owner(request):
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
        # The owner gets everything visitors get, to try it, but stays out of the numbers.
        mine = is_owner(request)
        if not mine:
            await keep(data.moment, data.answer, message)
        question, answers = preview.MOMENTS[data.moment]
        events.log(
            "Preview feedback (yours, not counted)" if mine else "Preview feedback", request=request, emoji="🧪", question=question,
            answer=answers.get(data.answer), body=message,
        )
        return Response(None, status_code=204, headers=HEADERS)
