from __future__ import annotations

import asyncio
import os
from datetime import UTC, datetime, timedelta
from typing import Any
from urllib.parse import urlencode

import aiohttp

from litestar import Controller, Request, get, post
from litestar.background_tasks import BackgroundTask
from litestar.exceptions import HTTPException, NotFoundException, PermissionDeniedException, ValidationException
from litestar.params import FromQuery
from litestar.response import Redirect, Template

from .catalog import ACTIVITY_LIMIT, EDITABLE, LIST_FIELDS, REPOSITORY_NAME, GitHub, Library, acquire, display, load, run_scan, safe_url, save
from . import suggestions

PAGE = os.environ.get("CATALOG_PATH", "/discord/libraries").rstrip("/")
PAGE_SIZES = (12, 24, 48)
SORTS = {
    "stars": "Most stars", "updated": "Latest push", "name": "Name A–Z",
    "forks": "Most forks", "released": "Latest release", "created": "Newest repository",
}
VIEWS = {
    "catalog": "Catalog", "fork": "Upstream fork", "push": "Push month",
    "language": "Language", "maintainer": "Maintainer", "owner": "GitHub owner",
}
DETAIL_TABS = {
    "overview": ("Overview", "book-open"), "packages": ("Packages", "package"),
    "addons": ("Add-ons", "blocks"), "forks": ("Forks", "git-fork"),
    "issues": ("Issues", "circle-dot"), "pulls": ("Pull requests", "git-pull-request"),
    "edit": ("Editing", "pencil"),
}
HEADERS = {
    "Cache-Control": "private, no-store",
    "Vary": "Cookie",
    "Referrer-Policy": "same-origin",
}


def redirect(library_id: int = 0, *, tab: str = "", background: BackgroundTask | None = None) -> Redirect:
    target = f"{PAGE}?library={library_id}" if library_id else PAGE
    if library_id and tab:
        target += "&" + urlencode({"tab": tab})
    return Redirect(target, status_code=303, headers=HEADERS, background=background)


FIELD_NAMES = {
    "name": "Display name", "description": "Description", "documentation": "Documentation URL",
    "changelog": "Changelog URL", "maintainers": "Maintainers", "features": "Features",
    "parents": "Parent libraries",
}


def is_owner(request: Request) -> bool:
    return bool(request.client and request.client.host in ("127.0.0.1", "::1")
                and request.headers.get("X-Catalog-Owner") == "1")


def repo_name(value: str) -> str:
    value = value.strip().removeprefix("https://github.com/").rstrip("/")
    if len(value) > 180 or not REPOSITORY_NAME.fullmatch(value) or value.split("/")[1] in (".", ".."):
        raise ValidationException("Use a public GitHub repository URL or owner/repository.")
    return value


def edit_value(field: str, value: object, repository: str) -> str:
    if not isinstance(value, str) or len(value) > 2000:
        raise ValidationException("Edit values must be 2,000 characters or fewer.")
    value = value.strip()
    if field == "name" and not value:
        raise ValidationException("A library needs a display name.")
    if field in ("documentation", "changelog") and value and not safe_url(value):
        raise ValidationException("Links must be HTTP or HTTPS URLs.")
    if field == "parents":
        parents = [repo_name(part) for part in value.split(",") if part.strip()]
        if any(parent.casefold() == repository.casefold() for parent in parents):
            raise ValidationException("A library cannot be its own parent.")
        value = ", ".join({parent.casefold(): parent for parent in parents}.values())
    return value


class DiscordLibrariesController(Controller):
    path = PAGE

    @get("/", cache=False)
    async def page(
        self, request: Request, q: FromQuery[str] = "", language: FromQuery[str] = "",
        sort: FromQuery[str] = "stars", library: FromQuery[int] = 0,
        excluded: FromQuery[bool] = False, kind: FromQuery[str] = "",
        fork: FromQuery[str] = "", status: FromQuery[str] = "", license: FromQuery[str] = "",
        feature: FromQuery[str] = "", resources: FromQuery[str] = "",
        activity: FromQuery[int] = 0, min_stars: FromQuery[str] = "",
        parent: FromQuery[str] = "", dependency: FromQuery[str] = "",
        view: FromQuery[str] = "catalog", group: FromQuery[str] = "", group_view: FromQuery[str] = "",
        p: FromQuery[int] = 1, size: FromQuery[int] = 12,
        submitted: FromQuery[bool] = False, review: FromQuery[bool] = False,
        suggestion_error: FromQuery[str] = "", tab: FromQuery[str] = "overview",
        activity_state: FromQuery[str] = "",
    ) -> Template | Redirect:
        owner = is_owner(request)
        if not owner and (review or excluded):
            raise PermissionDeniedException()
        lock = acquire()
        if lock:
            lock.close()
        catalog = load()
        rows = [display(lib, catalog.edits.get(lib.id, {})) for lib in catalog.libraries.values()]
        selected = next((row for row in rows if row["id"] == library), None)
        if library and (selected is None or (library in catalog.excluded and not owner)):
            raise NotFoundException("Library not found.")
        excluded_ids = set(catalog.excluded)
        active_rows = [row for row in rows if row["id"] not in excluded_ids]
        by_repository = {row["repository"].casefold(): row for row in active_rows}
        related = []
        related_forks = []
        if selected:
            repository = selected["repository"].casefold()
            related = [
                row for row in active_rows if repository in (parent.casefold() for parent in row["parents"])
            ]
            related.sort(key=lambda row: row["name"].casefold())
            related_forks = sorted(
                (row for row in active_rows if row["id"] != library and repository in (
                    row["fork_parent"].casefold(), row["fork_source"].casefold(),
                )),
                key=lambda row: row["stars"], reverse=True,
            )
        rows = [row for row in rows if (row["id"] in excluded_ids) == excluded]
        languages = sorted({row["language"] for row in rows}, key=str.casefold)
        licenses = sorted({row["license"] for row in rows if row["license"]}, key=str.casefold)
        features = sorted({item for row in rows for item in row["features"]}, key=str.casefold)
        stars_threshold = int(min_stars) if min_stars.isascii() and min_stars.isdecimal() and len(min_stars) <= 9 else 0
        view = view if view in VIEWS else "catalog"
        if view == "catalog" or (group_view and group_view != view):
            group = ""
        filters = dict(
            q=q, language=language, kind=kind, fork=fork, status=status, license=license,
            feature=feature, resources=resources, activity=activity, min_stars=stars_threshold,
            parent=parent, dependency=dependency,
        )
        terms = q.casefold().split()
        cutoff = (datetime.now(UTC) - timedelta(days=activity)).date().isoformat() if activity in (30, 90, 365) else ""
        sort = sort if sort in SORTS else "stars"
        size = size if size in PAGE_SIZES else PAGE_SIZES[0]

        def group_name(row: dict[str, Any]) -> str:
            if view == "fork":
                if not row["fork"]:
                    return "Original repositories"
                return row["fork_source"] or row["fork_parent"] or "Upstream unavailable"
            if view == "push":
                return row["pushed"][:7] or "Unknown"
            if view == "owner":
                return row["repository"].split("/", 1)[0]
            if view == "maintainer":
                return ", ".join(sorted(set(row["maintainers"]), key=str.casefold)) or "No listed maintainers"
            return row["language"]

        def group_label(name: str) -> str:
            if view == "push" and name != "Unknown":
                return datetime.strptime(name, "%Y-%m").strftime("%B %Y")
            return name

        def matches(row: dict[str, Any]) -> bool:
            searchable = " ".join((
                row["repository"], row["name"], row["description"], row["language"],
                row["fork_parent"], row["fork_source"], *row["topics"],
                *row["features"], *row["maintainers"], *row["parents"],
            )).casefold()
            return (
                all(term in searchable for term in terms)
                and (not language or row["language"] == language)
                and (kind not in ("wrapper", "addon") or bool(row["parents"]) == (kind == "addon"))
                and (fork not in ("original", "fork") or row["fork"] == (fork == "fork"))
                and (status not in ("active", "archived") or row["archived"] == (status == "archived"))
                and (not license or row["license"] == license)
                and (not feature or feature in row["features"])
                and (resources not in ("documentation", "changelog", "release") or bool(row[resources]))
                and (not cutoff or row["pushed"][:10] >= cutoff)
                and row["stars"] >= filters["min_stars"]
                and (not parent or parent.casefold() in (item.casefold() for item in row["parents"]))
                and (not dependency or any(
                    dependency.casefold() in item.casefold() for package in row["packages"]
                    for item in (*package["dependencies"], *package["development"])
                ))
                and (not group or group_name(row).casefold() == group.casefold())
            )

        visible = [row for row in rows if matches(row)]
        visible.sort(key=lambda row: row["name"].casefold())
        if sort != "name":
            if sort in ("stars", "forks"):
                key = "stars" if sort == "stars" else "fork_count"
                visible.sort(key=lambda row: row[key] if row[key] is not None else -1, reverse=True)
            else:
                key = "pushed" if sort == "updated" else sort
                visible.sort(key=lambda row: row[key], reverse=True)
        if view == "push":
            visible.sort(key=lambda row: (bool(row["pushed"]), row["pushed"][:7]), reverse=True)
        elif view != "catalog":
            visible.sort(key=lambda row: (
                group_name(row) in ("No listed maintainers", "Upstream unavailable", "Original repositories"),
                group_name(row).casefold(),
            ))

        page_count = max(1, (len(visible) + size - 1) // size)
        p = min(max(p, 1), page_count)
        start = (p - 1) * size

        def url(**updates: str | int) -> str:
            query = {**filters, "sort": sort if sort != "stars" else "", "size": size if size != PAGE_SIZES[0] else 0}
            query.update(excluded="true" if excluded else "", p=p if p > 1 else 0,
                         view=view if view != "catalog" else "", group=group)
            query.update(updates)
            encoded = urlencode({key: val for key, val in query.items() if val})
            return f"{PAGE}?{encoded}" if encoded else PAGE

        addons: dict[str, list[dict[str, Any]]] = {}
        grouped: dict[str, list[dict[str, Any]]] = {}
        wrappers = []
        for row in visible[start:start + size]:
            if view != "catalog":
                grouped.setdefault(group_name(row), []).append(row)
            elif row["parents"]:
                for repository in row["parents"]:
                    if not parent or repository.casefold() == parent.casefold():
                        addons.setdefault(repository.casefold(), []).append(row)
            else:
                wrappers.append(row)
        tab = "addons" if tab == "ecosystem" else tab if tab in DETAIL_TABS else "overview"
        activity_states = {"": "All", "open": "Open", "closed": "Closed"}
        if tab == "pulls":
            activity_states.update(merged="Merged", draft="Draft")
        activity_state = activity_state if activity_state in activity_states else ""
        items = selected.get("recent_issues" if tab == "issues" else "recent_pulls") if selected and tab in ("issues", "pulls") else None
        activity_rows = [
            item for item in items or [] if not activity_state or item["state"] == activity_state
        ][:ACTIVITY_LIMIT]
        wrapper_count = sum(not row["parents"] for row in rows)
        return Template(
            template_name="discord_library_catalog.html.jinja2", headers=HEADERS,
            context={
                "page": PAGE, "url": url, "rows": wrappers, "matches": len(visible),
                "search_index": [
                    {"name": row["name"], "repo": row["repository"], "lang": row["language"],
                     "href": url(library=row["id"]), "stars": row["stars"]}
                    for row in rows
                ] if not selected else [],
                "total": len(rows), "result_start": start + 1 if visible else 0,
                "result_end": min(start + size, len(visible)), "page_number": p,
                "page_count": page_count, "page_numbers": sorted({1, page_count, *range(max(1, p - 2), min(page_count, p + 2) + 1)}),
                "page_sizes": PAGE_SIZES, "size": size, "languages": languages, "licenses": licenses,
                "features": features, "filters": filters, "sort": sort, "sorts": SORTS, "selected": selected,
                "view": view, "views": VIEWS, "group": group, "group_label": group_label, "grouped": grouped,
                "zip_languages": [(value, value) for value in languages],
                "zip_licenses": [(value, value) for value in licenses],
                "zip_features": [(value, value) for value in features],
                "wrapper_count": wrapper_count, "addon_count": len(rows) - wrapper_count,
                "fork_count": sum(row["fork"] for row in rows),
                "busy": owner and lock is None, "catalog": catalog, "fields": EDITABLE,
                "owner": owner, "submitted": submitted, "review": review, "field_names": FIELD_NAMES,
                "suggestion_error": suggestion_error[:200],
                "detail_tab": tab, "detail_tabs": DETAIL_TABS, "activity_state": activity_state,
                "activity_available": items is not None, "activity_rows": activity_rows, "activity_states": activity_states,
                "suggestions": suggestions.pending() if review else [],
                "overrides": catalog.edits.get(library, {}),
                "excluded": excluded, "is_excluded": library in excluded_ids,
                "can_refresh": bool(catalog.libraries),
                "addons": dict(sorted(addons.items())), "related": related, "related_forks": related_forks,
                "by_repository": by_repository, "list_fields": LIST_FIELDS,
            },
        )

    @post("/suggest", status_code=303, request_max_body_size=12_288)
    async def suggest(self, request: Request) -> Redirect:
        form = await request.form()
        library_id = 0
        try:
            kind = form.get("kind")
            catalog = load()
            note = str(form.get("note", "")).strip()
            if len(note) > 1000:
                raise ValidationException("The note must be 1,000 characters or fewer.")
            if kind == "addition":
                repository = repo_name(str(form.get("repository", "")))
                if any(lib.repository.casefold() == repository.casefold() for lib in catalog.libraries.values()):
                    raise ValidationException("This repository is already in the catalog.")
                field = ""
                value = edit_value("parents", form.get("parents", ""), repository)
            elif kind == "edit":
                identifier = str(form.get("library", ""))
                library_id = int(identifier) if identifier.isdecimal() and len(identifier) <= 16 else 0
                library = catalog.libraries.get(library_id)
                field = str(form.get("field", ""))
                if not library or library_id in catalog.excluded:
                    library_id = 0
                    raise ValidationException("Choose an included library to correct.")
                if field not in EDITABLE:
                    raise ValidationException("Choose a library and a field to correct.")
                repository = library.repository
                value = edit_value(field, form.get("value"), repository)
            else:
                raise ValidationException("Choose a suggestion type.")
            try:
                suggestions.submit(library_id, repository, field, value, note)
            except ValueError as exc:
                raise ValidationException(str(exc)) from exc
        except ValidationException as exc:
            query = urlencode({"suggestion_error": exc.detail, **({"library": library_id, "tab": "edit"} if library_id else {})})
            return Redirect(f"{PAGE}?{query}", status_code=303, headers=HEADERS)
        query = urlencode({"submitted": "true", **({"library": library_id, "tab": "edit"} if library_id else {})})
        return Redirect(f"{PAGE}?{query}", status_code=303, headers=HEADERS)

    @staticmethod
    async def approve_addition(item: suggestions.Suggestion) -> Library:
        headers = {"Accept": "application/vnd.github+json", "User-Agent": "discord-library-catalog"}
        try:
            async with aiohttp.ClientSession(
                base_url="https://api.github.com", headers=headers, timeout=aiohttp.ClientTimeout(total=10),
            ) as session, asyncio.timeout(20):
                github = GitHub(session, os.environ.get("GITHUB_TOKEN", ""))
                repo = await github.get("/repos/" + item.repository, optional=True)
                parents = tuple(part.strip() for part in item.value.split(",") if part.strip())
                library = await github.inspect(repo, known=True, previous_parents=parents) if repo else None
        except (aiohttp.ClientError, TimeoutError) as exc:
            raise HTTPException(status_code=502, detail="GitHub could not load this repository. The suggestion is still pending.") from exc
        if library is None:
            raise ValidationException("GitHub could not find a public repository with a detected language.")
        return library

    @post("/manage", status_code=303)
    async def manage(self, request: Request) -> Redirect:
        if not is_owner(request):
            raise PermissionDeniedException()
        form = await request.form()
        action = form.get("action")
        if action not in ("discover", "refresh-all", "refresh", "edit", "reset", "exclude", "restore", "approve", "reject"):
            raise ValidationException("Unknown catalog action.")
        library_id = 0
        if action in ("refresh", "edit", "reset", "exclude", "restore"):
            try:
                library_id = int(str(form.get("library", "")))
            except ValueError:
                raise ValidationException("Choose a library.") from None
            if library_id <= 0:
                raise ValidationException("Choose a library.")

        handle = acquire()
        if handle is None:
            return redirect(library_id, tab="edit" if action in ("edit", "reset", "exclude", "restore") else "")
        background = None
        try:
            catalog = load()
            if action in ("approve", "reject"):
                identifier = str(form.get("suggestion", ""))
                item = suggestions.get_pending(int(identifier)) if identifier.isdecimal() and len(identifier) <= 16 else None
                if not item:
                    raise NotFoundException("Suggestion not found.")
                if action == "approve":
                    if item.library:
                        if item.library not in catalog.libraries:
                            raise NotFoundException("Library not found.")
                        catalog.edits.setdefault(item.library, {})[item.field] = item.value
                    else:
                        library = await self.approve_addition(item)
                        catalog.libraries.setdefault(library.id, library)
                    save(catalog)
                suggestions.finish(item.id, "approved" if action == "approve" else "rejected")
                return Redirect(PAGE + "?review=true", status_code=303, headers=HEADERS)
            if library_id and library_id not in catalog.libraries:
                raise NotFoundException("Library not found.")
            if action in ("discover", "refresh-all", "refresh"):
                task = BackgroundTask(run_scan, os.environ.get("GITHUB_TOKEN", ""), action, library_id, handle)
                response = redirect(library_id, background=task)
                background = task
                return response

            if action == "exclude":
                if library_id not in catalog.excluded:
                    catalog.excluded.append(library_id)
                catalog.message = "Excluded from the catalog."
            elif action == "restore":
                if library_id in catalog.excluded:
                    catalog.excluded.remove(library_id)
                catalog.message = "Restored to the catalog."
            elif action == "reset":
                catalog.edits.pop(library_id, None)
                catalog.message = "Restored GitHub values."
            else:
                original = display(catalog.libraries[library_id], {})
                overrides: dict[str, str] = {}
                for field in EDITABLE:
                    value = edit_value(field, form.get(field), original["repository"])
                    baseline = original[field]
                    if isinstance(baseline, list):
                        baseline = ", ".join(baseline)
                    if value != baseline:
                        overrides[field] = value
                if overrides:
                    catalog.edits[library_id] = overrides
                else:
                    catalog.edits.pop(library_id, None)
                catalog.message = "Saved library edits."
            save(catalog)
        finally:
            if background is None:
                handle.close()
        return redirect(library_id, tab="edit" if action in ("edit", "reset", "exclude", "restore") else "")
