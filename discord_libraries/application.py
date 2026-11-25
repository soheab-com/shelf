from __future__ import annotations

from pathlib import Path

from litestar import Litestar
from litestar.contrib.jinja import JinjaTemplateEngine
from litestar.static_files import StaticFilesConfig
from litestar.template.config import TemplateConfig

from .routes import PAGE, DiscordLibrariesController

PROJECT = Path(__file__).resolve().parents[1]


def configure_templates(engine: JinjaTemplateEngine) -> None:
    def static_url(path: str) -> str:
        file = PROJECT / "static" / path.lstrip("/")
        url = PAGE + "/assets" + path
        return f"{url}?v={file.stat().st_mtime_ns}" if file.is_file() else url

    engine.engine.globals["static_url"] = static_url


application = Litestar(
    route_handlers=[DiscordLibrariesController],
    openapi_config=None,
    static_files_config=[
        StaticFilesConfig(path=PAGE + "/assets", directories=[PROJECT / "static"], name="catalog-assets"),
    ],
    template_config=TemplateConfig(
        directory=PROJECT / "templates", engine=JinjaTemplateEngine, engine_callback=configure_templates,
    ),
)
