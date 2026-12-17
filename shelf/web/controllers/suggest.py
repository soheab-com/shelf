"""Suggestion page and submission handler."""

from __future__ import annotations

from litestar import Controller, Request, get, post
from litestar.exceptions import ValidationException
from litestar.response import Redirect, Template

from shelf.web.visitors import signed_in, visitor_record
from shelf.catalog import suggestions
from shelf.catalog.store import snapshot
from shelf.web import events
from shelf.web.controllers.common import (
    EDITABLE,
    HEADERS,
    HEALTH_TOPICS,
    base_context,
    edit_value,
    is_owner,
    library_url,
    repo_name,
    route_url,
    scan_busy,
)


class SuggestController(Controller):
    path = "/suggest"

    @get("/", name="catalog-suggest")
    async def page(
        self,
        request: Request,
        submitted: bool = False,
        suggestion_error: str = "",
    ) -> Template:
        owner = is_owner(request)
        busy = scan_busy(owner)
        return Template(
            template_name="pages/suggest.html.jinja2",
            headers=HEADERS,
            context=await base_context(
                request,
                nav_section="suggest",
                owner=owner,
                busy=busy,
                settings="suggest",
                submitted=submitted,
                suggestion_error=suggestion_error,
            ),
        )

    @post(
        "/",
        name="catalog-suggest-submit",
        status_code=303,
        request_max_body_size=12_288,
    )
    async def submit(self, request: Request) -> Redirect:
        form = await request.form()
        library_id = 0
        kind = form.get("kind")
        try:
            catalog = await snapshot()
            note = str(form.get("note", "")).strip()
            if len(note) > 1000:
                raise ValidationException("The note must be 1,000 characters or fewer.")
            if kind == "addition":
                repository = repo_name(str(form.get("repository", "")))
                if any(
                    lib.repository.casefold() == repository.casefold()
                    for lib in catalog.libraries.values()
                ):
                    raise ValidationException(
                        "This repository is already on Shelf."
                    )
                field = ""
                value = edit_value("parents", form.get("parents", ""), repository)
            elif kind == "health":
                identifier = str(form.get("library", ""))
                library_id = (
                    int(identifier)
                    if identifier.isdecimal() and len(identifier) <= 16
                    else 0
                )
                library = catalog.libraries.get(library_id)
                if not library or library_id in catalog.excluded:
                    library_id = 0
                    raise ValidationException("Choose an included library to report.")
                topic = str(form.get("topic", ""))
                if topic not in HEALTH_TOPICS:
                    raise ValidationException("Choose what looks wrong.")
                if len(note) < 5:
                    raise ValidationException("Tell us a little about what's wrong.")
                repository, field, value = (
                    library.repository,
                    "health",
                    HEALTH_TOPICS[topic],
                )
            elif kind == "edit":
                identifier = str(form.get("library", ""))
                library_id = (
                    int(identifier)
                    if identifier.isdecimal() and len(identifier) <= 16
                    else 0
                )
                library = catalog.libraries.get(library_id)
                field = str(form.get("field", ""))
                if not library or library_id in catalog.excluded:
                    library_id = 0
                    raise ValidationException("Choose an included library to correct.")
                if field not in EDITABLE:
                    raise ValidationException(
                        "Choose a library and a field to correct."
                    )
                repository = library.repository
                value = edit_value(field, form.get("value"), repository)
            else:
                raise ValidationException("Choose a suggestion type.")
            try:
                sender = visitor_record(await signed_in(request), request)
                await suggestions.submit(library_id, repository, field, value, note, sender)
            except ValueError as exc:
                raise ValidationException(str(exc)) from exc
        except ValidationException as exc:
            back = "health" if kind == "health" else "edit"
            if library_id:
                return Redirect(
                    library_url(
                        request.app, library_id, back, suggestion_error=exc.detail
                    ),
                    status_code=303,
                    headers=HEADERS,
                )
            return Redirect(
                route_url(
                    request.app,
                    "catalog-suggest",
                    query={"suggestion_error": exc.detail},
                ),
                status_code=303,
                headers=HEADERS,
            )

        events.log(
            "Suggestion sent", request=request, emoji="💡", colour=events.YELLOW,
            type="Health report" if kind == "health" else "Correction" if kind == "edit" else kind,
            repository=f"`{repository}`" if library_id else None, field=field, value=f"`{str(value)[:300]}`",
            body=note, links=[("Library", library_url(request.app, library_id))] if library_id else (),
        )
        back = "health" if kind == "health" else "edit"
        if library_id:
            return Redirect(
                library_url(request.app, library_id, back, submitted="true"),
                status_code=303,
                headers=HEADERS,
            )
        return Redirect(
            route_url(request.app, "catalog-suggest", query={"submitted": "true"}),
            status_code=303,
            headers=HEADERS,
        )
