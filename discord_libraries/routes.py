"""Backwards-compatible facade re-exporting split route controllers."""

from __future__ import annotations

from .controllers import (
    CONTROLLERS,
    AboutController,
    AdminController,
    CatalogController,
    LibraryController,
    ManageController,
    NewsController,
    SettingsController,
    SuggestController,
    library_url,
    route_url,
)

__all__ = [
    "AboutController",
    "AdminController",
    "CONTROLLERS",
    "CatalogController",
    "LibraryController",
    "ManageController",
    "NewsController",
    "SettingsController",
    "SuggestController",
    "library_url",
    "route_url",
]
