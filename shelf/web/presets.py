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


# Two switches may share a choice, but then they agree on its value. None of them hides a part of Health.
MOTION = Change("catalog-motion", "off", "No animations")
BOOKS = Change("catalog-home-books", "off", "No books on Home")
GRADIENTS = Change("catalog-style-gradient", "off", "No decorative gradients")
HOLOGRAPHIC = Change("catalog-glass-holographic", "off", "No holographic colors in Liquid Glass")
FLAT = Change("catalog-glass-flat-panels", "on", "Flat panels in Liquid Glass")
BANNERS = Change("catalog-card-banner", "off", "No banners on library cards")
HINTS = Change("catalog-hints", "off", "No hints that point out features")

# The steps of the Performance slider, from fast to full. Each one holds everything the next one does.
_BALANCED = (
    Change("catalog-motion-pages", "off", "Pages open right away, without an animation"),
    Change("catalog-motion-shared", "off", "Icons and banners don’t travel between pages"),
    Change("catalog-motion-books", "off", "No falling books"),
    Change("catalog-glass-soft-blur", "on", "Lighter blur in Liquid Glass"),
    HOLOGRAPHIC,
)
_FAST = (MOTION, BOOKS, GRADIENTS, FLAT, *_BALANCED)
LEVELS = (
    Preset("fast", "Fastest", "For an old device or a slow connection.", (
        BANNERS, Change("catalog-shadow", "off", "No shadows"), *_FAST,
    )),
    Preset("light", "Fast", "No animations or decoration.", _FAST),
    Preset("balanced", "Balanced", "Without the heaviest animations and effects.", _BALANCED),
)

GROUPS = (
    ("How Shelf looks and moves", (
        Preset("still", "No animations", "Nothing slides, fades or falls.", (MOTION,)),
        Preset("plain", "No extras", "Every feature stays, without animations and decoration.", (
            MOTION, BOOKS, GRADIENTS, HOLOGRAPHIC, FLAT, HINTS,
            Change("catalog-color-accents", "off", "Icons and section badges in one color"),
        )),
    )),
    ("What Shelf shows", (
        Preset("simple", "Essentials only", "Search, libraries and their main facts. The rest is hidden.", (
            BOOKS, BANNERS, HINTS,
            Change("catalog-motion-books", "off", "No falling books"),
            Change("catalog-motion-shared", "off", "Icons and banners don’t travel between pages"),
            Change("catalog-motion-design", "off", "Every design moves like Default"),
            Change("catalog-motion-press", "off", "Buttons and cards don’t move"),
            Change("catalog-news-teaser", "off", "No recent releases on Home"),
            Change("catalog-card-relationship", "off", "No fork and add-on labels on cards"),
            Change("catalog-card-forks", "off", "No fork count on cards"),
        )),
        Preset("compact", "More on screen", "Smaller cards and headers, so you scroll less.", (
            BANNERS, BOOKS,
            Change("catalog-card-compact", "on", "Compact library cards"),
            Change("catalog-material-compact-header", "on", "A smaller header in Material 3"),
        )),
        Preset("readable", "Easier to read", "Larger text, clearer edges and calm backgrounds.", (
            GRADIENTS, HOLOGRAPHIC,
            Change("catalog-font-size", "large", "Larger text"),
            Change("catalog-borders", "crisp", "Clearer borders"),
            Change("catalog-glass", "100", "Solid panels in Liquid Glass"),
        )),
    )),
)
PRESETS = tuple(preset for _, presets in GROUPS for preset in presets)
