"""Shape stored manifest data for the Packages tab: each package's dependencies, section by section,
under the name the manifest itself uses, with links to each registry page and to the line it came from."""

from __future__ import annotations

import re
from typing import Any, TypedDict
from urllib.parse import quote

from shelf.catalog.manifests import (
    CentralPackages,
    Manifest,
    Requirements,
    VersionCatalog,
    parser_for,
    python_marker,
)


class DependencyView(TypedDict):
    name: str
    version: str
    note: str
    url: str
    source: str
    line: int


class SectionView(TypedDict):
    key: str
    title: str
    source: str
    source_url: str
    group: str
    items: list[DependencyView]


class FeatureView(TypedDict):
    name: str
    enables: str


class PackageView(TypedDict):
    title: str
    version: str
    file: str
    file_url: str
    language: str
    license: str
    authors: list[str]
    requires: list[str]
    features: list[FeatureView]
    traits: list[str]
    private: bool
    sections: list[SectionView]
    count: int


GROUP_ORDER = (
    "runtime",
    "optional",
    "peer",
    "dev",
    "test",
    "build",
    "indirect",
    "other",
)


def readable_version(version: str) -> str:
    """Specifiers in plain symbols: ">=1.2,<2" reads as "≥ 1.2, < 2" and "==1.2" as "1.2"."""
    if version.startswith("workspace:"):
        return "workspace"
    version = re.sub(r",\s*", ", ", version)
    for operator, symbol in (
        (">=", "≥ "),
        ("<=", "≤ "),
        ("==", ""),
        ("~=", "~"),
        ("!=", "≠ "),
    ):
        version = version.replace(operator, symbol)
    return re.sub(r"(?<![≥≤≠])([<>])(?=\d)", r"\1 ", version).strip()


class PackageReader:
    """Turns one stored package into its view, using the manifest class that read it."""

    def __init__(self, package: dict[str, Any], blob: str) -> None:
        self.package = package
        self.file = str(package.get("file") or "")
        self.parser: type[Manifest] = parser_for(self.file) or Manifest
        self.blob = blob

    def line_url(self, line: int) -> str:
        if not self.blob:
            return ""
        url = f"{self.blob}/{quote(self.file)}"
        return f"{url}#L{line}" if line else url

    def entries(self) -> list[dict[str, Any]]:
        stored = self.package.get("entries")
        if stored:
            return [dict(entry) for entry in stored]
        return list(self.legacy_entries())

    def legacy_entries(self) -> Any:
        """Packages saved before entries existed: "name version" strings, others ending in "(section)"."""
        for text in self.package.get("dependencies") or []:
            name, version = self.split(str(text))
            yield {
                "name": name,
                "version": version,
                "section": "",
                "group": "runtime",
                "label": "",
                "note": "",
                "line": 0,
            }
        python = self.parser.language == "Python"
        for text in self.package.get("development") or []:
            text = str(text)
            section = ""
            if match := re.search(r"\s*\(([^()]*)\)$", text):
                section, text = match[1].strip(), text[: match.start()]
            requirement, _, marker = text.partition(";")
            name, version = self.split(requirement)
            kind, _, label_name = section.partition(":")
            if kind == "extra":
                label = f"Extra “{label_name}”"
            elif section:
                label = f"“{section}” group" if python else section
            else:
                label = (
                    "Optional dependencies"
                    if python
                    else "Development and optional dependencies"
                )
            yield {
                "name": name,
                "version": version,
                "section": section or "other",
                "group": "dev" if not section else "optional",
                "label": label,
                "note": python_marker(marker),
                "line": 0,
            }

    @staticmethod
    def split(text: str) -> tuple[str, str]:
        text = text.strip()
        if " " in text:
            name, version = text.split(" ", 1)
        elif text.count(":") == 2 and "//" not in text:
            group, artifact, version = text.split(":")
            name = f"{group}:{artifact}"
        elif match := re.match(r"^([A-Za-z0-9_.\-]+(?:\[[^\]]*\])?)\s*(.*)$", text):
            name, version = match.groups()
        else:
            name, version = text, ""
        return name, version.strip()

    def view(self) -> PackageView:
        package = self.package
        filename = self.file.rsplit("/", 1)[-1]
        # Sections with the same meaning (Gradle's testImplementation and testRuntimeOnly) share one list.
        sections: dict[str, SectionView] = {}
        for entry in self.entries():
            section = entry.get("section") or ""
            group = entry.get("group") or "runtime"
            title = entry.get("label") or ("Dependencies" if not section else section)
            source = section or self.parser.runtime_key
            if title not in sections:
                sections[title] = {
                    "key": re.sub(r"\W+", "-", section or "runtime")
                    .strip("-")
                    .casefold(),
                    "title": title,
                    "source": source,
                    "source_url": "",
                    "group": group,
                    "items": [],
                }
            elif source not in sections[title]["source"].split(", "):
                sections[title]["source"] += f", {source}"
            line = int(entry.get("line") or 0)
            if line and not sections[title]["source_url"]:
                sections[title]["source_url"] = self.line_url(line)
            version = str(entry.get("version") or "")
            sections[title]["items"].append(
                {
                    "name": str(entry["name"]),
                    "version": readable_version(version),
                    "note": str(entry.get("note") or ""),
                    "url": self.parser.registry_url(str(entry["name"]), version),
                    "source": self.line_url(line) if line else "",
                    "line": line,
                }
            )
        ordered = sorted(
            sections.values(),
            key=lambda item: (
                GROUP_ORDER.index(item["group"]) if item["group"] in GROUP_ORDER else 99
            ),
        )
        version = str(package.get("version") or "")
        if version in ("0.0.0", "0.0.0-dev") or " " in version:
            version = ""
        features = []
        for item in package.get("features") or []:
            flag, _, enables = str(item).partition(":")
            features.append({"name": flag.strip(), "enables": enables.strip()})
        return {
            "title": str(package.get("name") or filename),
            "version": version,
            "file": self.file,
            "file_url": self.line_url(0),
            "language": self.parser.language,
            "license": str(package.get("license") or ""),
            "authors": [
                str(author) for author in package.get("authors") or [] if author
            ][:4],
            "requires": [str(item) for item in package.get("requires") or []],
            "features": features,
            "traits": [str(item) for item in package.get("traits") or []],
            "private": bool(package.get("private")),
            "sections": ordered,
            "count": sum(len(section["items"]) for section in ordered),
        }


def _alias(name: str) -> str:
    return re.sub(r"[-_.]", ".", name.casefold())


def package_views(packages: list[dict[str, Any]], blob: str = "") -> list[PackageView]:
    """Every package file's view, after folding helper files into the packages that use them.
    `blob` is the repository's file URL prefix, like https://github.com/owner/repo/blob/main."""
    readers = [PackageReader(package, blob) for package in packages]
    views = [reader.view() for reader in readers]
    kinds = {id(view): reader.parser for view, reader in zip(views, readers)}

    # Requirements files belong to the Python package beside them: requirements.txt holds its runtime
    # dependencies when the pyproject loads them dynamically, the others become extra sections.
    requirement_views = [view for view in views if kinds[id(view)] is Requirements]
    target = next(
        (
            view
            for view in views
            if kinds[id(view)].language == "Python"
            and kinds[id(view)] is not Requirements
        ),
        None,
    )
    if requirement_views:
        target = target or requirement_views[0]
        if (
            target["title"] == target["file"].rsplit("/", 1)[-1]
            and kinds[id(target)] is Requirements
        ):
            target["title"] = "Python requirements"
        has_runtime = any(
            section["group"] == "runtime" for section in target["sections"]
        )
        for view in requirement_views:
            if view is target:
                continue
            for section in view["sections"]:
                if section["group"] == "runtime":
                    if has_runtime:
                        section = {
                            **section,
                            "title": f"From {view['file']}",
                            "group": "optional",
                            "key": "requirements",
                        }
                    else:
                        has_runtime = True
                        section = {**section, "source": view["file"]}
                target["sections"].append(section)
            target["traits"] += [
                trait for trait in view["traits"] if trait not in target["traits"]
            ]
            views.remove(view)
        target["sections"].sort(
            key=lambda item: (
                GROUP_ORDER.index(item["group"]) if item["group"] in GROUP_ORDER else 99
            )
        )

    # Gradle builds name dependencies by version-catalog alias (libs.jackson.core): show the real coordinates.
    catalog = next((view for view in views if kinds[id(view)] is VersionCatalog), None)
    if catalog and catalog["sections"]:
        items = catalog["sections"][0]["items"]
        known = {
            _alias(item["note"][6:]): item
            for item in items
            if item["note"].startswith("alias ")
        }
        bundles = {
            _alias(item["name"][8:]): item["note"][7:].split(", ")
            for item in items
            if item["note"].startswith("bundle ")
        }
        used = False
        for view in views:
            for section in view["sections"]:
                resolved = []
                for item in section["items"]:
                    alias = (
                        _alias(item["name"][5:])
                        if item["name"].startswith("libs.")
                        else ""
                    )
                    if alias.startswith("bundles.") and alias[8:] in bundles:
                        # A bundle stands for several libraries at once.
                        members = [
                            known[_alias(member)]
                            for member in bundles[alias[8:]]
                            if _alias(member) in known
                        ]
                        resolved += [
                            {
                                **member,
                                "note": f"from bundle {alias[8:]}",
                                "source": item["source"],
                                "line": item["line"],
                            }
                            for member in members
                        ]
                        used = True
                    elif alias in known:
                        resolved.append(
                            {
                                **known[alias],
                                "note": item["note"],
                                "source": item["source"],
                                "line": item["line"],
                            }
                        )
                        used = True
                    else:
                        resolved.append(item)
                section["items"] = resolved
        if used:
            views.remove(catalog)

    # .NET central package management: the versions live in Directory.Packages.props.
    central = next((view for view in views if kinds[id(view)] is CentralPackages), None)
    if (
        central
        and central["sections"]
        and any(view["language"] == ".NET" and view is not central for view in views)
    ):
        versions = {
            item["name"].casefold(): item["version"]
            for item in central["sections"][0]["items"]
        }
        for view in views:
            for section in view["sections"]:
                for item in section["items"]:
                    if not item["version"]:
                        item["version"] = versions.get(item["name"].casefold(), "")
        views.remove(central)

    for view in views:
        view["count"] = sum(len(section["items"]) for section in view["sections"])
    # Files that say nothing (a dune-project beside its .opam) only add noise next to ones that do.
    useful = [
        view
        for view in views
        if view["count"] or view["requires"] or view["features"] or view["version"]
    ]
    return useful or views
