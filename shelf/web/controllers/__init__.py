"""Litestar route controllers split by page."""

from __future__ import annotations

from shelf.web.controllers.about import AboutController
from shelf.web.controllers.account import AccountController
from shelf.web.controllers.admin import AdminController
from shelf.web.controllers.catalog import CatalogController
from shelf.web.controllers.common import library_url, route_url
from shelf.web.controllers.contact import ContactController
from shelf.web.controllers.experiment import ExperimentController
from shelf.web.controllers.favorites import FavoritesController
from shelf.web.controllers.features import FeaturesController
from shelf.web.controllers.library import LibraryController
from shelf.web.controllers.github_webhook import github_webhook
from shelf.web.controllers.maintain import MaintainController
from shelf.web.controllers.manage import ManageController
from shelf.web.controllers.news import NewsController
from shelf.web.controllers.oauth import OAuthController
from shelf.web.controllers.insights import InsightsController
from shelf.web.controllers.preview import PreviewController
from shelf.web.controllers.reviews import ReviewsController
from shelf.web.controllers.settings import SettingsController
from shelf.web.controllers.suggest import SuggestController
from shelf.web.controllers.support import SupportController

from shelf.web.controllers.refresh_request import RefreshRequestController
from shelf.web.controllers.share import ShareController

CONTROLLERS = [
    CatalogController,
    LibraryController,
    MaintainController,
    FavoritesController,
    FeaturesController,
    NewsController,
    ReviewsController,
    PreviewController,
    ExperimentController,
    SupportController,
    SuggestController,
    AboutController,
    ContactController,
    AccountController,
    OAuthController,
    SettingsController,
    AdminController,
    InsightsController,
    ManageController,
    RefreshRequestController,
    ShareController,
    github_webhook,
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
