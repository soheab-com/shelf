"""The owner's numbers. Each page takes its period and filters from the address."""

from __future__ import annotations

import asyncio
import csv
import io
import os
import shutil
import sqlite3
import tempfile
from collections.abc import Iterable
from datetime import UTC, datetime
from typing import Annotated, Any

from litestar import Controller, Request, get
from litestar.background_tasks import BackgroundTask
from litestar.exceptions import ClientException, NotFoundException
from litestar.params import Parameter
from litestar.response import File, Response, Template

from shelf.catalog.store import snapshot
from shelf.db.database import database
from shelf.web import browse, support, visits
from shelf.web.controllers.admin import admin_page
from shelf.web.controllers.common import FIELD_NAMES, HEADERS, require_owner
from shelf.web.insights import choices, community, comparisons, experiment, github, libraries, searches, storage, trial, visitors
from shelf.web.insights.base import OLDEST, RANGES, Filters

DOWNLOAD_LOCK = asyncio.Lock()
# Today's salted visitor hashes only exist to count unique visitors; they don't leave the server.
PRIVATE_TABLES = ("visitor_days", "visit_term_hashes", "comparison_hashes")


def strip_private(path: str) -> None:
    with sqlite3.connect(path) as conn:
        for table in PRIVATE_TABLES:
            conn.execute(f"DELETE FROM {table}")
    with sqlite3.connect(path) as conn:
        conn.execute("VACUUM")


def safe_cell(value: str | int) -> str | int:
    """Search terms and referrers come from anyone, and a spreadsheet runs a cell that starts like a formula."""
    return f"'{value}" if isinstance(value, str) and value.startswith(("=", "+", "-", "@", "\t", "\r")) else value


def csv_file(name: str, filters: Filters, header: Iterable[str], rows: Iterable[Iterable[str | int]]) -> Response[str]:
    text = io.StringIO()
    sheet = csv.writer(text)
    sheet.writerow(header)
    sheet.writerows([safe_cell(value) for value in row] for row in rows)
    file = f"shelf-{name}-{filters.period.start}-{filters.period.end}.csv"
    return Response(
        text.getvalue(), media_type="text/csv; charset=utf-8",
        headers={**HEADERS, "Content-Disposition": f'attachment; filename="{file}"'},
    )


def comparison_filters(request: Request) -> Filters:
    return Filters(
        request.query_params, comparisons.FIELDS, {"by": "visitors"},
        {"by": ("visitors", "views"), "size": comparisons.SIZES, "languages": comparisons.LANGUAGES},
    )


def visitor_filters(request: Request) -> Filters:
    return Filters(request.query_params, visitors.FIELDS, {"by": "visitors"}, {"who": visitors.WHO, "by": ("visitors", "views")})


async def insights_page(request: Request, page: str, filters: Filters, **context: Any) -> Template:
    context.setdefault("catalog", await snapshot())
    return await admin_page(request, page, filters=filters, period=filters.period, ranges=RANGES, oldest=OLDEST, **context)


class InsightsController(Controller):
    path = "/admin"
    guards = [require_owner]

    @get("/visitors", name="admin-visitors")
    async def visitors(self, request: Request) -> Template:
        filters = visitor_filters(request)
        catalog = await snapshot()

        def library(key: str) -> str:
            found = catalog.libraries.get(int(key)) if key.isdecimal() else None
            return found.repository if found else f"#{key}"

        names = {"who": lambda key: visitors.WHO[key], "page": visitors.page_name, "country": visitors.country_name, "library": library}
        return await insights_page(
            request, "visitors", filters, catalog=catalog, data=await visitors.report(filters),
            active=filters.active(names), who=visitors.WHO, names=names,
        )

    @get("/visitors/export", name="admin-visitors-export")
    async def export(self, request: Request) -> Response[str]:
        filters = visitor_filters(request)
        return csv_file("visitors", filters, visitors.EXPORT, await visitors.export(filters))

    @get("/comparisons", name="admin-comparisons")
    async def comparisons(self, request: Request) -> Template:
        filters = comparison_filters(request)
        catalog = await snapshot()

        def library(key: str) -> str:
            found = catalog.libraries.get(int(key)) if key.isdecimal() else None
            return found.repository if found else f"#{key}"

        return await insights_page(
            request, "comparisons", filters, catalog=catalog, data=await comparisons.report(filters),
            active=filters.active({"library": library, "size": comparisons.SIZES.__getitem__, "languages": comparisons.LANGUAGES.__getitem__}),
            sizes=comparisons.SIZES, languages=comparisons.LANGUAGES,
        )

    @get("/comparisons/export", name="admin-comparisons-export")
    async def export_comparisons(self, request: Request) -> Response[str]:
        filters = comparison_filters(request)
        return csv_file("comparisons", filters, comparisons.EXPORT, await comparisons.export(filters))

    @get("/community", name="admin-community")
    async def community(self, request: Request) -> Template:
        filters = Filters(request.query_params, community.FIELDS, {"show": "saved", "answers": "sent"}, {"show": community.SHOWN, "answers": ("sent", "unsent")})
        sent = filters["answers"] == "sent"
        scores = sorted(await support.picked(support.SCORES, sent), key=lambda item: -int(item.name))
        return await insights_page(
            request, "community", filters, data=await community.report(filters, FIELD_NAMES), shown=community.SHOWN,
            trial=await trial.report(filters.period), experiment=await experiment.report(filters.period),
            given=await support.answers(sent), all_given=sum((await support.answers()).values()), written=await support.messages() if sent else [],
            reasons=await support.picked(support.REASONS, sent), sites=await support.picked(support.SITES, sent),
            made=await support.picked(support.MADE, sent), matters=await support.picked(support.MATTERS, sent), where=await support.picked(support.WHERE, sent),
            too_much=await support.picked(support.TOO_MUCH, sent), again=await support.picked(support.AGAIN, sent), often=await support.picked(support.OFTEN, sent), scores=scores,
            score=round(sum(int(item.name) * item.count for item in scores) / sum(item.count for item in scores), 1) if scores else None)

    @get("/searches", name="admin-searches")
    async def searches(self, request: Request) -> Template:
        filters = Filters(request.query_params, searches.FIELDS, {"show": "terms"}, {"show": searches.SHOWN})
        return await insights_page(
            request, "searches", filters, data=await searches.report(filters), shown=searches.SHOWN, keep=visits.KEEP_DESCRIPTIONS)

    @get("/searches/export", name="admin-searches-export")
    async def export_descriptions(self, request: Request) -> Response[str]:
        filters = Filters(request.query_params, {})
        return csv_file("descriptions", filters, searches.EXPORT, await searches.export(filters))

    @get("/choices", name="admin-choices")
    async def choices(self, request: Request) -> Template:
        filters = Filters(request.query_params, {})
        return await insights_page(request, "choices", filters, data=await choices.report(filters))

    @get("/libraries", name="admin-libraries")
    async def libraries(self, request: Request) -> Template:
        filters = Filters(
            request.query_params, libraries.FIELDS, {"show": "stars"},
            {"show": libraries.SHOWN, "kind": libraries.KINDS, "state": libraries.STATES, "size": libraries.SIZES},
        )
        return await insights_page(
            request, "libraries", filters, data=await libraries.report(filters), shown=libraries.SHOWN,
            active=filters.active({
                "kind": libraries.KINDS.__getitem__, "state": libraries.STATES.__getitem__, "size": libraries.SIZES.__getitem__}),
        )

    @get("/stats", name="admin-stats")
    async def github(self, request: Request) -> Template:
        filters = Filters(
            request.query_params, github.FIELDS, choices={"caller": github.CALLERS, "bucket": github.BUCKETS})
        catalog = await snapshot()
        return await insights_page(
            request, "stats", filters, catalog=catalog, data=await github.report(catalog, filters),
            active=filters.active({"caller": github.CALLERS.__getitem__, "bucket": github.BUCKETS.__getitem__}),
        )

    @get("/database", name="admin-database")
    async def database(self, request: Request) -> Template:
        filters = Filters(request.query_params, storage.FIELDS, {"sort": "size"}, {"sort": storage.SORTS})
        return await insights_page(request, "database", filters, data=await storage.report(filters), sorts=storage.SORTS)

    @get("/stats/download", name="admin-stats-download")
    async def download(self, request: Request) -> Any:
        folder = tempfile.mkdtemp(prefix="catalog-download-")
        path = os.path.join(folder, "catalog.sqlite3")

        def cleanup() -> None:
            shutil.rmtree(folder, ignore_errors=True)

        if DOWNLOAD_LOCK.locked():
            cleanup()
            raise ClientException("A download is already being prepared.", status_code=429)
        try:
            async with DOWNLOAD_LOCK:
                async with database.catalog_connection() as conn:
                    await conn.execute("VACUUM INTO ?", (path,))
                await asyncio.to_thread(strip_private, path)
        except Exception:
            cleanup()
            raise

        return File(
            path,
            filename=f"catalog-{datetime.now(UTC).date().isoformat()}.sqlite3",
            media_type="application/vnd.sqlite3",
            headers=HEADERS,
            background=BackgroundTask(cleanup),
        )

    @get("/stats/table/{name:str}", name="admin-stats-table")
    async def table(
        self,
        request: Request,
        name: str,
        offset: Annotated[int, Parameter(ge=0, le=10_000_000)] = 0,
        q: Annotated[str, Parameter(max_length=100)] = "",
    ) -> Template:
        names = await browse.tables()
        if name not in names:
            raise NotFoundException("No such table.")
        data = await browse.rows(name, offset=offset, q=q, known=names)
        return await admin_page(
            request, "database", "browse", catalog=await snapshot(), name=name, data=data, offset=offset, q=q,
            table_names=names,
        )
