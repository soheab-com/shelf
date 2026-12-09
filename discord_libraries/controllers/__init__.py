"""Litestar route controllers split by page."""

from __future__ import annotations

from .about import AboutController
from .admin import AdminController, ManageController
from .catalog import CatalogController
from .common import library_url, route_url
from .library import LibraryController
from .news import NewsController
from .reviews import ReviewsController
from .settings import SettingsController
from .suggest import SuggestController

CONTROLLERS = [
    CatalogController,
    LibraryController,
    NewsController,
    ReviewsController,
    SuggestController,
    AboutController,
    SettingsController,
    AdminController,
    ManageController,
]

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
