"""What browsers tell about the Discord server design: joining and leaving it, and answers to its questions."""

from __future__ import annotations

from typing import Annotated, Literal

from litestar import Controller, Request, get, post
from litestar.datastructures import UploadFile
from litestar.enums import RequestEncodingType
from litestar.exceptions import NotFoundException, ValidationException
from litestar.params import Body
from litestar.response import Response

from shelf.web import events, experiment, pictures, usage
from shelf.web.controllers.common import HEADERS, is_owner, require_owner, route_url
from shelf.web.controllers.preview import keep, record
from shelf.web.controllers.reviews import require_same_origin

# Being shown the invitation is only counted.
LOGGED = {
    "joined": ("Started using the Discord server design", "🎮", events.GREEN),
    "returned": ("Still using the Discord server design", "🔁", events.BLURPLE),
    "declined": ("Doesn’t want to try the Discord server design", "🙅", events.GREY),
    "left": ("Stopped using the Discord server design", "👋", events.YELLOW),
}


class Event(experiment.Use):
    event: Literal["shown", "joined", "returned", "declined", "left"] = "shown"


class ExperimentController(Controller):
    path = "/experiment"

    @post("/events", status_code=204, request_max_body_size=2048)
    async def event(
        self, request: Request, data: Annotated[Event, Body(media_type=RequestEncodingType.URL_ENCODED)],
    ) -> Response[None]:
        require_same_origin(request)
        # The owner sees their own in the log, to try it, but stays out of the numbers.
        mine = is_owner(request)
        if not mine and not usage.counts(request):
            return Response(None, status_code=204, headers=HEADERS)
        if not mine:
            await record(experiment.PREFIX + data.event)
        if data.event in LOGGED:
            title, emoji, colour = LOGGED[data.event]
            events.log(title + " (you)" * mine, request=request, emoji=emoji, colour=colour, **experiment.describe(data))
        return Response(None, status_code=204, headers=HEADERS)

    @post("/feedback", status_code=204, request_max_body_size=pictures.LIMIT * pictures.MAX_BYTES + 32_768)
    async def feedback(self, request: Request) -> Response[None]:
        """A form, with pictures when someone added them."""
        require_same_origin(request)
        form = await request.form()
        sent = {name: str(form.get(name) or "").strip() for name in ("moment", "answer", "message", *experiment.Use.__struct_fields__)}
        moment, answer, message = sent["moment"], sent["answer"], sent["message"].replace("\r\n", "\n")
        files = [file for file in form.getall("pictures", []) if isinstance(file, UploadFile)]
        if len(files) > pictures.LIMIT or not experiment.accepts(moment, answer, message, len(files)):
            raise ValidationException("This feedback can’t be sent.")
        try:
            drawn = [await pictures.redraw(await file.read()) for file in files]
        except ValueError as exc:
            raise ValidationException(str(exc)) from exc
        mine = is_owner(request)
        if not mine:
            feedback_id = await keep(experiment.PREFIX + moment, answer, message)
            if drawn:
                await pictures.save(feedback_id, drawn)
        question, answers = experiment.MOMENTS[moment]
        title, emoji, colour = (
            ("Doesn’t match Discord", "🔍", events.YELLOW) if moment == experiment.MISMATCH
            else ("Discord server design feedback", "💬", events.GREEN))
        use = experiment.Use(**{name: sent[name] for name in experiment.Use.__struct_fields__})
        events.log(
            title + " (yours, not counted)" * mine, request=request, emoji=emoji, colour=colour, pictures=drawn, body=message,
            links=[("Community", route_url(request.app, "admin-community"))] if not mine else [],
            question=question if moment not in experiment.WITH_PICTURES else None, answer=answers.get(answer), **experiment.describe(use),
        )
        return Response(None, status_code=204, headers=HEADERS)

    @get("/pictures/{picture_id:int}", guards=[require_owner], name="experiment-picture")
    async def picture(self, picture_id: int) -> Response[bytes]:
        data = await pictures.load(picture_id)
        if data is None:
            raise NotFoundException()
        return Response(data, media_type="image/webp", headers={"Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff"})
