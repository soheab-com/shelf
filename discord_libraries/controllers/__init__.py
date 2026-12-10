"""Litestar route controllers split by page."""

from __future__ import annotations

from .about import AboutController
from .account import AccountController
from .admin import AdminController, ManageController, RefreshManageController
from .catalog import CatalogController
from .common import library_url, route_url
from .favorites import FavoritesController
from .features import FeaturesController
from .library import LibraryController
from .news import NewsController
from .reviews import ReviewsController
from .settings import SettingsController
from .suggest import SuggestController

from .refresh_request import RefreshRequestController

CONTROLLERS = [
    CatalogController,
    LibraryController,
    FavoritesController,
    FeaturesController,
    NewsController,
    ReviewsController,
    SuggestController,
    AboutController,
    AccountController,
    SettingsController,
    AdminController,
    ManageController,
    RefreshRequestController,
    RefreshManageController,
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
