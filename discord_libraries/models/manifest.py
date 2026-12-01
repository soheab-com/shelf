"""Manifest and package data models."""

from __future__ import annotations

import msgspec


class Dependency(msgspec.Struct, omit_defaults=True):
    name: str
    version: str | None = None
    # Where it sits in the manifest ("project.optional-dependencies.voice"); None for runtime dependencies.
    section: str | None = None
    # What the section is for: runtime, optional, peer, dev, test, build, indirect or other.
    group: str = "runtime"
    # The section in plain words ("Extra “voice”").
    label: str | None = None
    note: str | None = None
    line: int | None = None


class Package(msgspec.Struct, omit_defaults=True):
    file: str
    name: str | None = None
    version: str | None = None
    license: str | None = None
    authors: list[str] = msgspec.field(default_factory=list)
    maintainers: list[str] = msgspec.field(default_factory=list)
    # Flat "name version" strings, kept for the dependency filter and for data saved before `entries`.
    dependencies: list[str] = msgspec.field(default_factory=list)
    development: list[str] = msgspec.field(default_factory=list)
    entries: list[Dependency] = msgspec.field(default_factory=list)
    # Toolchain and platform needs, like "Python >=3.9", "Node.js >=18" or "C++ 20".
    requires: list[str] = msgspec.field(default_factory=list)
    # Feature flags a user can switch on, like Cargo features: "voice: songbird, opus".
    features: list[str] = msgspec.field(default_factory=list)
    # Facts about the package itself: "ES modules", "Ships TypeScript types", "Edition 2021".
    traits: list[str] = msgspec.field(default_factory=list)
    private: bool = False
