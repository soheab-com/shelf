"""The page with Shelf's numbers, and answers to whether people use it."""

from __future__ import annotations

from typing import Annotated

import msgspec
from litestar import Controller, Request, get, post
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotFoundException, ValidationException
from litestar.params import Body
from litestar.response import Response, Template

from shelf.catalog.store import snapshot
from shelf.web import events, support
from shelf.web.controllers.common import HEADERS, base_context, is_owner, scan_busy
from shelf.web.controllers.reviews import require_same_origin
from shelf.web.visits import BOT


class Answer(msgspec.Struct):
    key: str
    answer: str
    reasons: str = ""
    """With commas."""
    message: str = ""
    sent: bool = False


class SupportController(Controller):
    path = "/support"

    @get("/", name="catalog-support")
    async def page(self, request: Request) -> Template:
        owner = is_owner(request)
        catalog = await snapshot()
        days = await support.people()
        return Template(template_name="pages/support.html.jinja2", headers=HEADERS, context={
            **await base_context(request, nav_section="support", owner=owner, busy=scan_busy(owner)),
            "days": days[-support.DAYS_SHOWN:],
            "average": round(sum(count for _, count in days) / len(days)) if days else 0,
            "since": support.COUNTED_SINCE,
            "libraries": len(catalog.libraries.keys() - set(catalog.excluded)),
            "answers": await support.answers(),
        })

    @post("/answer", status_code=201, request_max_body_size=24576)
    async def answer(
        self, request: Request, data: Annotated[Answer, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        if await support.until() is None:
            raise NotFoundException()
        message = data.message.strip().replace("\r\n", "\n")
        reasons = data.reasons.split(",") if data.reasons else []
        if not support.accepts(data.key, data.answer, reasons, message):
            raise ValidationException("This answer can’t be sent.")
        mine = is_owner(request)
        agent = request.headers.get("user-agent", "")
        if not mine and (not agent or BOT.search(agent)):
            return Response(None, status_code=201, headers=HEADERS)
        if not mine:
            await support.save(data.key, data.answer, reasons, message, data.sent)
        if reasons and not data.sent:
            return Response(None, status_code=201, headers=HEADERS)
        events.log(
            "Do you use Shelf?" + " (yours, not counted)" * mine, request=request, emoji="👋",
            colour=events.GREEN if data.answer == "use" else events.BLURPLE, answer=support.ANSWERS[data.answer][0],
            **{name: next((options[key] for key in reasons if key in options), None) for name, options in (
                ("use_it_again", support.AGAIN), ("comes_by", support.OFTEN), ("would_recommend", support.SCORES))},
            reasons=", ".join(support.LABELS[key] for key in reasons if key in support.LABELS), body=message)
        return Response(None, status_code=201, headers=HEADERS)
