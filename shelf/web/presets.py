"""Settings → Presets: switches that each set many choices at once. The browser saves and restores them (pages/presets.ts)."""

from __future__ import annotations

from typing import NamedTuple


class Change(NamedTuple):
    key: str
    value: str
    label: str
    """What the visitor notices."""


class Preset(NamedTuple):
    key: str
    title: str
    description: str
    changes: tuple[Change, ...]

    @property
    def values(self) -> dict[str, str]:
        return {change.key: change.value for change in self.changes}


# Two switches may share a choice, but then they agree on its value, and none is a part of another.
BOOKS = Change("catalog-home-books", "off", "No books on Home")
GRADIENTS = Change("catalog-style-gradient", "off", "No decorative gradients")
HOLOGRAPHIC = Change("catalog-glass-holographic", "off", "No holographic colors in Liquid Glass")
BANNERS = Change("catalog-card-banner", "off", "No banners on library cards")
HINTS = Change("catalog-hints", "off", "No hints that point out features")
MOTION = Change("catalog-motion", "off", "No animations")

PRESETS = (
    Preset("plain", "No extras", "Keep every feature, without the decoration and animations.", (
        MOTION, BOOKS, GRADIENTS, HOLOGRAPHIC, HINTS,
        Change("catalog-color-accents", "off", "Icons and section badges in one color"),
    )),
    Preset("fast", "Faster", "Less to load and draw. For an older device or a slow connection.", (
        MOTION, BOOKS, GRADIENTS, HOLOGRAPHIC, BANNERS,
        Change("catalog-shadow", "off", "No shadows"),
        Change("catalog-glass-soft-blur", "on", "Lighter blur in Liquid Glass"),
        Change("catalog-glass-flat-panels", "on", "Flat panels in Liquid Glass"),
    )),
    Preset("simple", "Essentials only", "Search, libraries and their main facts. The rest is hidden.", (
        BOOKS, BANNERS, HINTS,
        Change("catalog-motion-books", "off", "No falling books"),
        Change("catalog-motion-shared", "off", "Icons and banners don’t travel between pages"),
        Change("catalog-motion-design", "off", "Every design moves like Default"),
        Change("catalog-motion-press", "off", "Buttons and cards don’t move"),
        Change("catalog-news-teaser", "off", "No recent releases on Home"),
        Change("catalog-card-relationship", "off", "No fork and add-on labels on cards"),
        Change("catalog-card-forks", "off", "No fork count on cards"),
        Change("catalog-health-stats", "off", "No repository stats under Health"),
        Change("catalog-health-history", "off", "No Health history"),
        Change("catalog-health-outlook", "off", "No guess at future updates"),
        Change("catalog-health-breakdown", "off", "No Health score breakdown"),
    )),
)
