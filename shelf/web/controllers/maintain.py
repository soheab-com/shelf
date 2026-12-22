"""Changes verified maintainers make to their own listing."""

from __future__ import annotations

from typing import Any

from litestar import Controller, Request, post
from litestar.exceptions import NotFoundException, PermissionDeniedException, ValidationException
from litestar.params import FromPath
from litestar.response import Redirect

from shelf.catalog.detection import display
from shelf.catalog.store import acquire, load, save, snapshot
from shelf.web import assessment, events, feedback, maintainers, oauth
from shelf.web.controllers.common import FIELD_NAMES, edit_value, page_redirect

ACTIONS = {
    "edit": "edit", "reset": "edit", "hide": "hide", "show": "hide",
    "hide-review": "reviews", "show-review": "reviews",
}
TITLES = {
    "edit": "Listing edited", "reset": "Listing restored to GitHub’s values", "hide": "Listing hidden",
    "show": "Listing shown again", "hide-review": "Review hidden", "show-review": "Review shown again",
}


def text_of(value: Any) -> str:
    return ", ".join(value) if isinstance(value, list) else value or ""


class MaintainController(Controller):
    path = "/maintain"

    @post("/{library:int}", name="library-maintain", status_code=303, request_max_body_size=32_768)
    async def change(self, request: Request, library: FromPath[int]) -> Redirect:
        form = await request.form()
        action = str(form.get("action", ""))
        if action not in ACTIONS:
            raise ValidationException("Unknown action.")
        access = await maintainers.access(request, library)
        if not getattr(access, ACTIONS[action]):
            raise PermissionDeniedException()
        entry = (await snapshot()).libraries.get(library)
        if entry is None:
            raise NotFoundException("Library not found.")

        detail: dict[str, Any] = {}
        if action in ("hide-review", "show-review"):
            author = str(form.get("author", ""))
            name = await feedback.set_review_hidden(library, author, action == "hide-review")
            if name is None:
                raise NotFoundException("Review unavailable.")
            detail["Review by"] = name
        else:
            if access.role == "owner":
                raise PermissionDeniedException()  # The owner's own form posts to /manage.
            handle = acquire()
            if handle is None:
                return page_redirect(request.app, library, tab="manage", result="busy")
            with handle:
                catalog = await load()
                if library not in catalog.libraries:
                    raise NotFoundException("Library not found.")
                if action in ("edit", "reset"):
                    detail = self.edit(catalog, library, form if action == "edit" else None)
                elif action == "hide":
                    if library in catalog.excluded:
                        return page_redirect(request.app, library, tab="manage")
                    catalog.excluded.append(library)
                else:
                    if library not in catalog.excluded or not await maintainers.hidden_by_maintainer(library):
                        raise PermissionDeniedException()
                    catalog.excluded.remove(library)
                if action in ("edit", "reset") and not detail:
                    return page_redirect(request.app, library, tab="manage", result="unchanged")
                await save(catalog)
                if action in ("hide", "show"):
                    await maintainers.set_hidden_by_maintainer(library, action == "hide")
            await assessment.fresh()

        identity = await oauth.current_identity(request) if access.role != "owner" else None
        await maintainers.record(identity, library, entry.repository, action, detail)
        events.log(
            TITLES[action], request=request, emoji="🔧", repository=f"`{entry.repository}`",
            by=f"@{identity.username} (GitHub)" if identity else "Owner",
            body="\n".join(f"{label}: {value}" for label, value in detail.items()),
        )
        return page_redirect(request.app, library, tab="manage", result=action)

    @staticmethod
    def edit(catalog: Any, library: int, form: Any | None) -> dict[str, str]:
        """Apply a maintainer's values (GitHub's own without a form) and return what changed."""
        saved = catalog.edits.get(library, {})
        original = display(catalog.libraries[library], {})
        shown = display(catalog.libraries[library], saved)
        overrides = {field: value for field, value in saved.items() if field not in maintainers.EDIT_FIELDS}
        for field in maintainers.EDIT_FIELDS if form is not None else ():
            value = edit_value(field, form.get(field), original["repository"])
            if value != text_of(original[field]):
                overrides[field] = value
        after = display(catalog.libraries[library], overrides)
        if overrides:
            catalog.edits[library] = overrides
        else:
            catalog.edits.pop(library, None)
        return {
            FIELD_NAMES[field]: text_of(after[field]) or "(empty)"
            for field in maintainers.EDIT_FIELDS if text_of(after[field]) != text_of(shown[field])
        }
