"""Contact and site feedback page controller."""

from __future__ import annotations

from litestar import Controller, Request, get, post
from litestar.exceptions import ValidationException
from litestar.response import Redirect, Template

from shelf.catalog import suggestions
from shelf.web import events
from shelf.web.controllers.common import (
    HEADERS,
    base_context,
    is_owner,
    route_url,
    scan_busy,
)
from shelf.web.visitors import signed_in, visitor_record

FEEDBACK_TOPICS = {
    "idea": "Idea or improvement",
    "bug": "Bug report",
    "data": "Missing or wrong data",
    "other": "Other feedback",
}


class ContactController(Controller):
    path = "/contact"

    @get("/", name="catalog-contact")
    async def page(
        self,
        request: Request,
        sent: bool = False,
        feedback_error: str = "",
    ) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/contact.html.jinja2",
            headers=HEADERS,
            context={
                **(
                    await base_context(
                        request,
                        nav_section="contact",
                        owner=owner,
                        busy=busy,
                    )
                ),
                "sent": sent,
                "feedback_error": feedback_error,
                "feedback_topics": FEEDBACK_TOPICS,
            },
        )

    @post(
        "/",
        name="catalog-contact-submit",
        status_code=303,
        request_max_body_size=12_288,
    )
    async def submit(self, request: Request) -> Redirect:
        form = await request.form()
        topic = str(form.get("topic", "")).strip()
        page_ref = str(form.get("page_ref", "")).strip()
        message = str(form.get("message", "")).strip()
        try:
            if topic not in FEEDBACK_TOPICS:
                raise ValidationException("Choose a feedback topic.")
            if len(message) < 5:
                raise ValidationException("Write at least a few words so we know how to help.")
            if len(message) > 1000:
                raise ValidationException("Feedback must be 1,000 characters or fewer.")
            if len(page_ref) > 200:
                raise ValidationException("Page link must be 200 characters or fewer.")
            note = f"Page: {page_ref}\n\n{message}" if page_ref else message
            sender = visitor_record(await signed_in(request), request)
            try:
                await suggestions.submit(
                    0,
                    "shelf/feedback",
                    "feedback",
                    FEEDBACK_TOPICS[topic],
                    note,
                    sender,
                )
            except ValueError as exc:
                raise ValidationException(str(exc)) from exc
        except ValidationException as exc:
            return Redirect(
                route_url(
                    request.app,
                    "catalog-contact",
                    query={"feedback_error": exc.detail},
                ),
                status_code=303,
                headers=HEADERS,
            )

        events.log(
            "Site feedback sent", request=request, emoji="✉️", topic=FEEDBACK_TOPICS[topic],
            page=f"`{page_ref}`" if page_ref else None, body=message,
        )
        return Redirect(
            route_url(request.app, "catalog-contact", query={"sent": "true"}),
            status_code=303,
            headers=HEADERS,
        )
