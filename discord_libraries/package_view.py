"""Shape manifest data for the Packages tab: what a library needs, what it can add, and its tooling."""

from __future__ import annotations

import re
from typing import Any, TypedDict

# Optional groups that only matter to people working on the library itself.
TOOLING = {
    "build", "changelog", "ci", "codemod", "coverage", "dev", "docs", "examples", "format", "lint",
    "maintainer", "mkdocs", "nox", "profiling", "pytest", "release", "ruff", "slotscheck", "test",
    "tests", "tools", "tox", "typecheck", "types", "typing",
}
_GROUP = re.compile(r"\s*\(([^()]*)\)$")
_PYTHON = re.compile(r"^([A-Za-z0-9_.\-]+(?:\[[^\]]*\])?)\s*(.*)$")


class Dependency(TypedDict):
    name: str
    version: str
    note: str


class Extra(TypedDict):
    key: str
    title: str
    install: str
    items: list[Dependency]


class PackageView(TypedDict):
    title: str
    version: str
    file: str
    license: str
    authors: list[str]
    requires: list[Dependency]
    features: list[Extra]
    tooling: list[tuple[str, list[Dependency]]]


_MARKER = re.compile(r"\b(python_version|python_full_version|sys_platform|platform_system|os_name|platform_python_implementation|implementation_name|extra)\b")
_PLATFORMS = {"win32": "Windows", "windows": "Windows", "linux": "Linux", "darwin": "macOS", "nt": "Windows", "posix": "Linux and macOS"}
_PYTHON_FILES = ("pyproject.toml", "setup.py", "setup.cfg")


def _condition(marker: str) -> str:
    """Turn one PEP 508 marker into plain words; unknown shapes stay as written."""
    parts = []
    for clause in re.split(r"\s+and\s+", marker.strip()):
        match = re.fullmatch(r"(\w+)\s*(==|!=|<=|>=|<|>)\s*['\"]([^'\"]+)['\"]", clause.strip())
        if not match:
            return marker.strip()
        name, op, value = match.groups()
        if name in ("sys_platform", "platform_system", "os_name"):
            place = _PLATFORMS.get(value.casefold(), value)
            parts.append(f"{place} only" if op == "==" else f"not on {place}")
        elif name in ("python_version", "python_full_version"):
            parts.append({"<": f"Python below {value}", "<=": f"Python {value} and older", ">": f"Python above {value}",
                          ">=": f"Python {value} and newer", "==": f"Python {value} only", "!=": f"not on Python {value}"}[op])
        elif name in ("platform_python_implementation", "implementation_name"):
            parts.append(f"{value} only" if op == "==" else f"not on {value}")
        else:
            return marker.strip()
    return ", ".join(parts)


def _split(entry: str, note: str = "") -> Dependency | None:
    entry = entry.strip()
    if not entry or "\n" in entry or len(entry) > 160:
        return None
    if " " in entry:
        name, version = entry.split(" ", 1)
    elif entry.count(":") == 2 and "//" not in entry:
        group, artifact, version = entry.split(":")
        name = f"{group}:{artifact}"
    elif match := _PYTHON.match(entry):
        name, version = match.groups()
    else:
        name, version = entry, ""
    version = version.strip()
    version = "" if version in ("*", "") else re.sub(r",\s*", ", ", version)
    return {"name": name, "version": _readable(version), "note": note}


def _readable(version: str) -> str:
    """Python specifiers in plain symbols: ">=1.2, <2" reads as "≥ 1.2, < 2", "==1.2" as "1.2"."""
    for operator, symbol in ((">=", "≥ "), ("<=", "≤ "), ("==", ""), ("~=", "~"), ("!=", "≠ ")):
        version = version.replace(operator, symbol)
    return re.sub(r"(?<![≥≤≠])([<>])(?=\d)", r"\1 ", version)


def _entries(values: list[str]) -> list[tuple[str, Dependency]]:
    out: list[tuple[str, Dependency]] = []
    for value in values:
        group = ""
        if match := _GROUP.search(value):
            group, value = match.group(1).strip(), value[: match.start()]
        requirement, _, marker = value.partition(";")
        if marker and _MARKER.search(marker):
            parts = [(requirement, _condition(marker))]
        else:
            parts = [(part, "") for part in value.split(";")]
        for part, note in parts:
            if dependency := _split(part, note):
                out.append((group, dependency))
    return out


def _is_tooling(group: str) -> bool:
    return not group or group.split(".")[0].casefold() in TOOLING


def package_views(packages: list[dict[str, Any]]) -> list[PackageView]:
    views: list[PackageView] = []
    for package in packages:
        features: dict[str, list[Dependency]] = {}
        tooling: dict[str, list[Dependency]] = {}
        for group, dependency in _entries(package.get("development") or []):
            target = tooling if _is_tooling(group) else features
            target.setdefault(group.split(".")[-1] if group else "Other", []).append(dependency)
        version = str(package.get("version") or "")
        if version in ("0.0.0", "0.0.0-dev") or ":" in version or " " in version:
            version = ""
        file = str(package.get("file") or "")
        name = str(package.get("name") or "")
        python = file.rsplit("/", 1)[-1] in _PYTHON_FILES
        extras: list[Extra] = [
            {
                "key": key,
                "title": key,
                "install": f'pip install "{name}[{key}]"' if python and name and key != "Other" else "",
                "items": items,
            }
            for key, items in features.items()
        ]
        views.append({
            "title": str(package.get("name") or file.rsplit("/", 1)[-1]),
            "version": version,
            "file": file,
            "license": str(package.get("license") or ""),
            "authors": [str(author) for author in package.get("authors") or [] if author][:4],
            "requires": [dependency for _, dependency in _entries(package.get("dependencies") or [])],
            "features": extras,
            "tooling": list(tooling.items()),
        })
    return views
