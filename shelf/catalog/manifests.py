"""Read package manifests as data. Package code and build tools are never executed.

Every supported file format is a `Manifest` subclass. A subclass says which files it reads, which
language and registry they belong to, and implements `parse()`, which reports what it finds through
the base class: `add()` for each dependency (with the manifest section it sits in and its line),
`require()` for toolchain needs, `feature()` for feature flags and `trait()` for facts about the
package. The base class turns that into a stored `Package`.
"""

from __future__ import annotations

import ast
import configparser
import msgspec
import re
import tomllib
import xml.etree.ElementTree as ET
from typing import Any, ClassVar
from urllib.parse import quote

from shelf.models import Dependency, Package


def as_table(value: Any) -> dict[str, Any]:
    return value if isinstance(value, dict) else {}


def as_text(value: Any) -> str:
    return value if isinstance(value, str) else ""


NOREPLY = re.compile(r"(?:\d+\+)?([A-Za-z0-9-]+)@users\.noreply\.github\.com", re.I)
GITHUB_PROFILE = re.compile(r"github\.com/([A-Za-z0-9-]+)/?(?:[\s)>\]\"']|$)", re.I)


def person(value: Any) -> str:
    """One author or maintainer as the catalog keeps them: "@login" when a GitHub username can be told
    for sure (a noreply address or a github.com profile link), otherwise the plain name."""
    if isinstance(value, dict):
        email, url = (
            as_text(value.get("email")),
            as_text(value.get("url") or value.get("homepage")),
        )
        value = (
            as_text(value.get("name"))
            + (f" <{email}>" if email else "")
            + (f" ({url})" if url else "")
        )
    if not isinstance(value, str):
        return ""
    if match := NOREPLY.search(value) or GITHUB_PROFILE.search(value):
        return "@" + match[1]
    name = re.split(r"[<(\[]", value, maxsplit=1)[0].strip().strip(",\"'")
    return name if name and "@" not in name and len(name) <= 80 else ""


def people(value: Any) -> list[str]:
    if isinstance(value, (dict, str)):
        value = (
            [value]
            if not isinstance(value, str) or "," not in value or "<" not in value
            else value.split(",")
        )
    if not isinstance(value, (tuple, list)):
        return []
    return [name for name in dict.fromkeys(person(item) for item in value) if name]


def name_and_version(item: str) -> tuple[str, str]:
    """ "pkg >=1.0", "pkg>=1.0" or "pkg[extra]~=2" -> (name, version)."""
    item = " ".join(item.split())
    if match := re.match(r"^([A-Za-z0-9_.@/\-]+(?:\[[^\]]*\])?)\s*(.*)$", item):
        return match[1], match[2].strip()
    return item, ""


def group_for(name: str) -> str:
    """What a named group or extra is for, judged by its name: tests, building, or day-to-day development."""
    name = name.casefold()
    if re.search(r"test|pytest|coverage|tox|nox", name):
        return "test"
    if re.search(r"build|release|publish", name):
        return "build"
    if re.search(
        r"\bdev|lint|typ|format|ruff|docs?\b|mkdocs|sphinx|\bci\b|tool|maintain", name
    ):
        return "dev"
    return "optional"


REGISTRIES = {
    "pypi": "https://pypi.org/project/{}/",
    "npm": "https://www.npmjs.com/package/{}",
    "jsr": "https://jsr.io/{}",
    "packagist": "https://packagist.org/packages/{}",
    "crates": "https://crates.io/crates/{}",
    "go": "https://pkg.go.dev/{}",
    "nuget": "https://www.nuget.org/packages/{}",
    "rubygems": "https://rubygems.org/gems/{}",
    "pub": "https://pub.dev/packages/{}",
    "hex": "https://hex.pm/packages/{}",
    "wally": "https://wally.run/package/{}",
    "pesde": "https://pesde.dev/packages/{}",
    "dub": "https://code.dlang.org/packages/{}",
    "haxelib": "https://lib.haxe.org/p/{}",
    "julia": "https://juliahub.com/ui/Packages/General/{}",
    "clojars": "https://clojars.org/{}",
    "cran": "https://cran.r-project.org/package={}",
    "hackage": "https://hackage.haskell.org/package/{}",
    "opam": "https://opam.ocaml.org/packages/{}/",
    "racket": "https://pkgs.racket-lang.org/package/{}",
    "vcpkg": "https://vcpkg.io/en/package/{}",
    "conan": "https://conan.io/center/recipes/{}",
    "luarocks": "https://luarocks.org/search?q={}",
    "nimble": "https://nimble.directory/pkg/{}",
    "lit": "https://github.com/{}",
    "xrepo": "https://xrepo.xmake.io/#/packages/linux?id={}",
}
_LOCAL_SOURCES = ("workspace", "path", "git", "url")


class Manifest:
    """One manifest file. Subclasses read one format each."""

    files: ClassVar[tuple[str, ...]] = ()
    suffixes: ClassVar[tuple[str, ...]] = ()
    language: ClassVar[str] = ""
    # Key in REGISTRIES for links to dependency pages; empty when dependencies have no registry.
    registry: ClassVar[str] = ""
    # The manifest key that holds runtime dependencies, shown beside "Dependencies".
    runtime_key: ClassVar[str] = "dependencies"
    # Build scripts say less than real manifests, so they're read only when there's room.
    low_priority: ClassVar[bool] = False

    def __init__(self, path: str, text: str) -> None:
        self.path = path
        self.filename = path.rsplit("/", 1)[-1]
        self.text = text
        self.lines = text.splitlines()
        self.package = Package(path)

    # -- Reporting what was found ---------------------------------------------------------------------

    def add(
        self,
        name: str,
        version: str = "",
        *,
        section: str = "",
        group: str = "runtime",
        label: str = "",
        note: str = "",
        near: str = "",
        line: int = 0,
    ) -> None:
        """One dependency. `near` is text at the top of its section, to find its line from."""
        name = name.strip()
        if not name or len(name) > 200:
            return
        cleaned_version = " ".join(str(version).split()) or None
        found_line = (
            line or self.locate(name, near or section.rsplit(".", 1)[-1]) or None
        )
        self.package.entries.append(
            Dependency(
                name=name,
                version=cleaned_version,
                section=section or None,
                group=group if section else "runtime",
                label=label or None,
                note=note or None,
                line=found_line,
            )
        )

    def add_all(self, items: Any, **options: Any) -> None:
        for name, version in self.pairs(items):
            self.add(name, version, **options)

    def require(self, item: str) -> None:
        if item.strip():
            self.package.requires.append(" ".join(item.split()))

    def trait(self, item: str) -> None:
        self.package.traits.append(item)

    def feature(self, flag: str, enables: list[Any] | None = None) -> None:
        self.package.features.append(
            f"{flag}: {', '.join(str(item) for item in enables)}" if enables else flag
        )

    def describe(self, fields: dict[str, Any]) -> None:
        """Name, version, licence and people, which most formats spell the same way."""
        package = self.package
        package.name = as_text(fields.get("name")) or package.name
        package.version = as_text(fields.get("version")) or package.version
        licence = fields.get("license")
        if isinstance(licence, dict):
            package.license = as_text(licence.get("text")) or as_text(
                licence.get("type")
            )
        elif isinstance(licence, list):
            package.license = ", ".join(
                item for item in licence if isinstance(item, str)
            )
        else:
            package.license = as_text(licence) or package.license
        package.authors = (
            people(fields.get("authors") or fields.get("author")) or package.authors
        )
        package.maintainers = (
            people(fields.get("maintainers") or fields.get("maintainer"))
            or package.maintainers
        )
        if contributors := people(fields.get("contributors")):  # npm, haxelib
            package.authors = list(dict.fromkeys([*package.authors, *contributors]))

    # -- Helpers for reading -------------------------------------------------------------------------

    def search(self, pattern: str, flags: int = re.M) -> str:
        match = re.search(pattern, self.text, flags)
        return match[1].strip() if match else ""

    def numbered(self) -> enumerate[str]:
        return enumerate(self.lines, 1)

    @staticmethod
    def pairs(value: Any) -> list[tuple[str, str]]:
        """Dependency lists in their common shapes: {"name": "1.0"}, {"name": {"version": ...}}, ["name 1.0"]."""
        if isinstance(value, dict):
            out = []
            for name, spec in value.items():
                if isinstance(spec, dict):
                    spec = spec.get("version") or (
                        "git" if "git" in spec else "path" if "path" in spec else ""
                    )
                out.append((str(name), spec if isinstance(spec, str) else ""))
            return out
        if isinstance(value, str):
            value = [
                line
                for line in value.splitlines()
                if line.strip() and not line.lstrip().startswith("#")
            ]
        if isinstance(value, (list, tuple)):
            return [name_and_version(item) for item in value if isinstance(item, str)]
        return []

    def locate(self, name: str, near: str = "") -> int:
        """The line a dependency sits on, searching from its section's heading; 0 when not found."""
        token = re.compile(
            rf"(?<![\w.\-/@]){re.escape(name.split('[', 1)[0])}(?![\w\-])", re.I
        )
        start = 0
        if near:
            start = next(
                (
                    index
                    for index, line in enumerate(self.lines)
                    if near.casefold() in line.casefold()
                ),
                0,
            )
        for index in (*range(start, len(self.lines)), *range(0, start)):
            if token.search(self.lines[index]):
                return index + 1
        return 0

    # -- What each format implements -----------------------------------------------------------------

    def parse(self) -> None:
        raise NotImplementedError

    @classmethod
    def reads(cls, path: str) -> bool:
        filename = path.rsplit("/", 1)[-1]
        return filename in cls.files or (
            bool(cls.suffixes) and filename.endswith(cls.suffixes)
        )

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        """The registry page for a dependency, or "" when it isn't published there."""
        if (
            version in _LOCAL_SOURCES
            or version.startswith(("workspace:", "file:", "link:"))
            or " " in name
        ):
            return ""
        template = REGISTRIES.get(cls.registry)
        return template.format(quote(name, safe="@/")) if template else ""

    # -- Running -------------------------------------------------------------------------------------

    def result(self) -> Package | None:
        package = self.package
        seen: set[tuple[str, str]] = set()
        entries = []
        for entry in package.entries:
            section = entry.section or ""
            if (entry.name.casefold(), section) not in seen:
                seen.add((entry.name.casefold(), section))
                entries.append(entry)
        package.entries = entries[:200]
        package.dependencies = [
            f"{entry.name} {entry.version or ''}".strip()
            for entry in entries
            if not entry.section
        ][:80]
        package.development = [
            f"{entry.name} {entry.version or ''}".strip() + f" ({entry.section})"
            for entry in entries
            if entry.section
        ][:120]
        package.requires = list(dict.fromkeys(package.requires))[:12]
        package.features = package.features[:40]
        package.traits = list(dict.fromkeys(package.traits))[:8]
        useful = (
            package.name,
            package.version,
            package.license,
            package.authors,
            package.entries,
            package.requires,
        )
        return package if any(useful) else None


# ---------------------------------------------------------------------------------------------------
# Python

_PLATFORMS = {
    "win32": "Windows",
    "windows": "Windows",
    "linux": "Linux",
    "darwin": "macOS",
    "nt": "Windows",
    "posix": "Linux and macOS",
}


def python_marker(marker: str) -> str:
    """A PEP 508 environment marker in plain words; unknown shapes stay as written."""
    marker = marker.strip()
    if not marker:
        return ""
    parts = []
    for clause in re.split(r"\s+and\s+", marker):
        match = re.fullmatch(
            r"(\w+)\s*(==|!=|<=|>=|<|>)\s*['\"]([^'\"]+)['\"]", clause.strip()
        )
        if not match:
            return marker
        name, op, value = match.groups()
        if name in ("sys_platform", "platform_system", "os_name"):
            place = _PLATFORMS.get(value.casefold(), value)
            parts.append(f"{place} only" if op == "==" else f"not on {place}")
        elif name in ("python_version", "python_full_version"):
            parts.append(
                {
                    "<": f"Python below {value}",
                    "<=": f"Python {value} and older",
                    ">": f"Python above {value}",
                    ">=": f"Python {value} and newer",
                    "==": f"Python {value} only",
                    "!=": f"not on Python {value}",
                }[op]
            )
        elif name in ("platform_python_implementation", "implementation_name"):
            parts.append(f"{value} only" if op == "==" else f"not on {value}")
        else:
            return marker
    return ", ".join(parts)


class PythonManifest(Manifest):
    language = "Python"
    registry = "pypi"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        return super().registry_url(name.split("[", 1)[0], version)

    def add_requirement(self, text: str, **options: Any) -> None:
        """One PEP 508 requirement, "pkg[extra]>=1; python_version<'3.11'". The marker becomes a note."""
        requirement, _, marker = text.partition(";")
        name, version = name_and_version(requirement)
        self.add(name, version, note=python_marker(marker), **options)

    def add_group(
        self, name: str, lines: Any, *, section: str, label: str, extra: bool
    ) -> None:
        group = group_for(name)
        if not extra and group == "optional":
            group = (
                "dev"  # Dependency groups are never installed by users of the package.
            )
        for line in lines if isinstance(lines, list) else []:
            if isinstance(line, str):
                self.add_requirement(
                    line, section=section, group=group, label=label, near=f"{name} ="
                )


class PyProject(PythonManifest):
    files = ("pyproject.toml",)

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        tool = as_table(config.get("tool"))
        poetry = as_table(tool.get("poetry"))
        project = as_table(config.get("project"))
        self.describe(dict(poetry) | project)
        for line in project.get("dependencies") or []:
            if isinstance(line, str):
                self.add_requirement(line, near="dependencies")
        for name, spec in as_table(poetry.get("dependencies")).items():
            version = (
                spec
                if isinstance(spec, str)
                else as_text(as_table(spec).get("version"))
            )
            if name.casefold() == "python":
                self.require(f"Python {version}")
            elif "dependencies" not in project:
                self.add(name, version, near="tool.poetry.dependencies")
        if python := as_text(project.get("requires-python")):
            self.require(f"Python {python}")
        if "dependencies" in (project.get("dynamic") or []):
            self.trait("Dependencies loaded from another file")
        for extra, lines in as_table(project.get("optional-dependencies")).items():
            self.add_group(
                extra,
                lines,
                section=f"project.optional-dependencies.{extra}",
                label=f"Extra “{extra}”",
                extra=True,
            )
        for extra, members in as_table(poetry.get("extras")).items():
            self.feature(extra, members if isinstance(members, list) else None)
        for group, lines in as_table(config.get("dependency-groups")).items():
            self.add_group(
                group,
                lines,
                section=f"dependency-groups.{group}",
                label=f"Group “{group}”",
                extra=False,
            )
        for group, table in as_table(poetry.get("group")).items():
            kind = group_for(group) if group_for(group) != "optional" else "dev"
            for name, version in self.pairs(as_table(table).get("dependencies")):
                self.add(
                    name,
                    version,
                    section=f"tool.poetry.group.{group}",
                    group=kind,
                    label=f"Group “{group}”",
                    near=f"group.{group}",
                )
        for owner in ("poetry", "uv", "pdm"):
            for name, version in self.pairs(
                as_table(tool.get(owner)).get("dev-dependencies")
            ):
                self.add(
                    name,
                    version,
                    section=f"tool.{owner}.dev-dependencies",
                    group="dev",
                    label="Development dependencies",
                )
        build = as_table(config.get("build-system"))
        for line in build.get("requires") or []:
            if isinstance(line, str):
                self.add_requirement(
                    line,
                    section="build-system.requires",
                    group="build",
                    label="Build system",
                    near="build-system",
                )
        if backend := as_text(build.get("build-backend")):
            self.trait(f"Built with {backend.split('.')[0]}")
        if scripts := as_table(project.get("scripts")) or as_table(
            poetry.get("scripts")
        ):
            self.trait("Command-line tools: " + ", ".join(list(scripts)[:4]))


class SetupCfg(PythonManifest):
    files = ("setup.cfg",)
    runtime_key = "install_requires"

    def parse(self) -> None:
        config = configparser.ConfigParser(interpolation=None)
        config.read_string(self.text)
        self.describe(
            dict(config["metadata"]) if config.has_section("metadata") else {}
        )
        for line in config.get("options", "install_requires", fallback="").splitlines():
            if line.strip():
                self.add_requirement(line, near="install_requires")
        if python := config.get("options", "python_requires", fallback=""):
            self.require(f"Python {python}")
        if config.has_section("options.extras_require"):
            for extra, lines in config.items("options.extras_require"):
                self.add_group(
                    extra,
                    [line for line in lines.splitlines() if line.strip()],
                    section=f"extras_require.{extra}",
                    label=f"Extra “{extra}”",
                    extra=True,
                )


class SetupPy(PythonManifest):
    files = ("setup.py",)
    runtime_key = "install_requires"

    def parse(self) -> None:
        for node in ast.walk(ast.parse(self.text)):
            if not isinstance(node, ast.Call):
                continue
            func = node.func
            if not (
                (isinstance(func, ast.Name) and func.id == "setup")
                or (isinstance(func, ast.Attribute) and func.attr == "setup")
            ):
                continue
            fields: dict[str, Any] = {}
            for keyword in node.keywords:
                if keyword.arg and isinstance(
                    keyword.value, (ast.Constant, ast.List, ast.Tuple, ast.Dict)
                ):
                    try:
                        fields[keyword.arg] = ast.literal_eval(keyword.value)
                    except (ValueError, TypeError):
                        continue
            self.describe(fields)
            for line in fields.get("install_requires") or []:
                if isinstance(line, str):
                    self.add_requirement(line, near="install_requires")
            if python := as_text(fields.get("python_requires")):
                self.require(f"Python {python}")
            for extra, lines in as_table(fields.get("extras_require")).items():
                self.add_group(
                    extra,
                    list(lines) if isinstance(lines, (list, tuple)) else [lines],
                    section=f"extras_require.{extra}",
                    label=f"Extra “{extra}”",
                    extra=True,
                )
            return


class Requirements(PythonManifest):
    """requirements.txt and its relatives: requirements-dev.txt, dev-requirements.txt, requirements/test.txt."""

    runtime_key = "requirements.txt"
    PATTERN = re.compile(
        r"(?i)^(?:requirements(?:[-_.][\w.-]+)?|[\w.-]+[-_]requirements)\.(?:txt|in)$"
    )
    RUNTIME_NAMES = frozenset(
        {
            "",
            "base",
            "main",
            "prod",
            "production",
            "requirements",
            "common",
            "core",
            "install",
            "runtime",
        }
    )

    @classmethod
    def reads(cls, path: str) -> bool:
        folder, _, filename = path.rpartition("/")
        in_folder = folder.rsplit("/", 1)[
            -1
        ].casefold() == "requirements" and filename.endswith((".txt", ".in"))
        return in_folder or bool(cls.PATTERN.match(filename))

    def purpose(self) -> str:
        """What the file is for, from its name: "" for runtime, otherwise the name's own word ("dev")."""
        stem = re.sub(r"(?i)\.(txt|in)$", "", self.filename)
        if (
            "/" not in self.path
            or self.path.rsplit("/", 2)[-2].casefold() != "requirements"
        ):
            stem = re.sub(r"(?i)requirements", "", stem)
        stem = stem.strip("-_.")
        return "" if stem.casefold() in self.RUNTIME_NAMES else stem

    def parse(self) -> None:
        purpose = self.purpose()
        for number, raw in self.numbered():
            line = raw.split(" #", 1)[0].strip()
            if not line or line.startswith("#"):
                continue
            if line.startswith(("-r ", "-c ", "--requirement", "--constraint")):
                self.trait("Includes " + line.split(None, 1)[-1])
                continue
            if line.startswith("-") or "://" in line or line.startswith((".", "/")):
                continue
            if purpose:
                self.add_requirement(
                    line,
                    section=self.path,
                    group=group_for(purpose)
                    if group_for(purpose) != "optional"
                    else "dev",
                    label=f"From {self.path}",
                    line=number,
                )
            else:
                self.add_requirement(line, line=number)


class Pipfile(PythonManifest):
    files = ("Pipfile",)
    runtime_key = "[packages]"

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        self.add_all(config.get("packages") or {}, near="[packages]")
        self.add_all(
            config.get("dev-packages") or {},
            section="dev-packages",
            group="dev",
            label="Development dependencies",
            near="[dev-packages]",
        )
        if python := as_text(as_table(config.get("requires")).get("python_version")):
            self.require(f"Python {python}")


# ---------------------------------------------------------------------------------------------------
# JavaScript, Deno, PHP


class PackageJson(Manifest):
    files = ("package.json",)
    language = "JavaScript"
    registry = "npm"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        if version.startswith("npm:"):
            name = re.match(r"npm:(@?[^@]+)", version)[1]
        elif re.match(
            r"(github:|git\+|git:|https?:|file:|link:|workspace:|catalog:)", version
        ):
            return ""
        return super().registry_url(name, version)

    def parse(self) -> None:
        fields = msgspec.json.decode(self.text)
        if not isinstance(fields, dict):
            return
        self.describe(fields)
        self.add_all(fields.get("dependencies") or {}, near='"dependencies"')
        peer_meta = as_table(fields.get("peerDependenciesMeta"))
        for name, version in self.pairs(fields.get("peerDependencies")):
            optional = as_table(peer_meta.get(name)).get("optional")
            self.add(
                name,
                version,
                section="peerDependencies",
                group="peer",
                label="Peer dependencies",
                note="optional" if optional else "",
                near='"peerDependencies"',
            )
        self.add_all(
            fields.get("optionalDependencies") or {},
            section="optionalDependencies",
            group="optional",
            label="Optional dependencies",
            near='"optionalDependencies"',
        )
        self.add_all(
            fields.get("devDependencies") or {},
            section="devDependencies",
            group="dev",
            label="Development dependencies",
            near='"devDependencies"',
        )
        bundled = fields.get("bundleDependencies") or fields.get("bundledDependencies")
        for name in bundled if isinstance(bundled, list) else []:
            self.add(
                str(name),
                section="bundleDependencies",
                group="other",
                label="Bundled dependencies",
                near="bundle",
            )
        for engine, label in (
            ("node", "Node.js"),
            ("bun", "Bun"),
            ("deno", "Deno"),
            ("npm", "npm"),
        ):
            if value := as_text(as_table(fields.get("engines")).get(engine)):
                self.require(f"{label} {value}")
        self.package.private = fields.get("private") is True
        if fields.get("type") == "module":
            self.trait("ES modules")
        if fields.get("types") or fields.get("typings"):
            self.trait("Ships TypeScript types")
        workspaces = fields.get("workspaces")
        if isinstance(workspaces, dict):
            workspaces = workspaces.get("packages")
        if isinstance(workspaces, list) and workspaces:
            self.trait("Workspace: " + ", ".join(str(item) for item in workspaces[:6]))
        if manager := as_text(fields.get("packageManager")):
            self.trait(f"Uses {manager.split('+', 1)[0]}")


class Deno(Manifest):
    """deno.json(c) and jsr.json. Imports map an alias to a specifier such as "jsr:@std/assert@^1"."""

    files = ("deno.json", "deno.jsonc", "jsr.json")
    language = "Deno"
    runtime_key = "imports"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        if match := re.match(r"(jsr|npm):(@?[^@\s]+)$", name):
            return REGISTRIES[match[1]].format(quote(match[2], safe="@/"))
        return name if name.startswith("https://") else ""

    def parse(self) -> None:
        text = self.text
        if self.filename == "deno.jsonc":
            text = re.sub(
                r'("(?:\\.|[^"\\])*")|//[^\n]*|/\*.*?\*/',
                lambda m: m.group(1) or "",
                text,
                flags=re.S,
            )
            text = re.sub(r",(\s*[}\]])", r"\1", text)
        fields = msgspec.json.decode(text)
        if not isinstance(fields, dict):
            return
        self.describe(fields)
        for alias, target in as_table(fields.get("imports")).items():
            if not isinstance(target, str):
                continue
            match = re.match(r"((?:jsr|npm):@?[^@]+)(?:@(.*))?$", target)
            source, version = (match[1], match[2] or "") if match else (target, "")
            short = source.split(":", 1)[-1]
            self.add(
                source,
                version,
                note="" if alias.rstrip("/") in (short, source) else f"as {alias}",
                near=f'"{alias}"',
            )
        if self.filename == "jsr.json":
            self.trait("Published to JSR")
        elif "exports" in fields:
            self.trait("Has JSR exports")
        if isinstance(fields.get("workspace"), list):
            self.trait(
                "Workspace: " + ", ".join(str(item) for item in fields["workspace"][:6])
            )


class Composer(Manifest):
    files = ("composer.json",)
    language = "PHP"
    registry = "packagist"
    runtime_key = "require"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        return super().registry_url(name, version) if "/" in name else ""

    def parse(self) -> None:
        fields = msgspec.json.decode(self.text)
        if not isinstance(fields, dict):
            return
        self.describe(fields)
        for name, version in self.pairs(fields.get("require")):
            if name == "php":
                self.require(f"PHP {version}")
            elif name.startswith("ext-"):
                self.require(f"PHP extension {name[4:]}")
            else:
                self.add(name, version, near='"require"')
        self.add_all(
            fields.get("require-dev") or {},
            section="require-dev",
            group="dev",
            label="Development dependencies",
            near='"require-dev"',
        )
        for name, reason in as_table(fields.get("suggest")).items():
            self.add(
                name,
                section="suggest",
                group="optional",
                label="Suggested packages",
                note=as_text(reason)[:80],
                near='"suggest"',
            )
        if (kind := as_text(fields.get("type"))) and kind != "library":
            self.trait(f"Composer type {kind}")


# ---------------------------------------------------------------------------------------------------
# Rust, Go


class Cargo(Manifest):
    files = ("Cargo.toml",)
    language = "Rust"
    registry = "crates"

    def crates(self, table: Any, **options: Any) -> None:
        """A Cargo dependency table: versions, git and path sources, optional flags and chosen features."""
        for name, spec in as_table(table).items():
            if isinstance(spec, str):
                self.add(name, spec, **options)
                continue
            if not isinstance(spec, dict):
                continue
            version = as_text(spec.get("version"))
            if spec.get("workspace") is True:
                version = "workspace"
            elif not version:
                version = "git" if "git" in spec else "path" if "path" in spec else ""
            notes = []
            if spec.get("optional"):
                notes.append("optional")
            if crate := as_text(spec.get("package")):
                notes.append(f"crate {crate}")
            if isinstance(spec.get("features"), list) and spec["features"]:
                notes.append(
                    "features " + ", ".join(str(item) for item in spec["features"][:6])
                )
            if spec.get("default-features") is False:
                notes.append("no default features")
            self.add(name, version, note=", ".join(notes), **options)

    def parse(self) -> None:
        fields = tomllib.loads(self.text)
        workspace = as_table(fields.get("workspace"))
        meta = dict(as_table(workspace.get("package"))) | as_table(
            fields.get("package")
        )
        self.describe(meta)
        if "dependencies" in fields:
            self.crates(fields["dependencies"], near="[dependencies]")
        else:
            self.crates(workspace.get("dependencies"), near="[workspace.dependencies]")
        self.crates(
            fields.get("dev-dependencies"),
            section="dev-dependencies",
            group="dev",
            label="Development dependencies",
            near="[dev-dependencies]",
        )
        self.crates(
            fields.get("build-dependencies"),
            section="build-dependencies",
            group="build",
            label="Build dependencies",
            near="[build-dependencies]",
        )
        for target, table in as_table(fields.get("target")).items():
            self.crates(
                as_table(table).get("dependencies"),
                section=f"target.'{target}'.dependencies",
                group="optional",
                label=f"Only for {target}",
                near=target,
            )
        for flag, members in as_table(fields.get("features")).items():
            if isinstance(members, list):
                self.feature(flag, members)
        if version := as_text(meta.get("rust-version")):
            self.require(f"Rust {version}")
        if edition := as_text(meta.get("edition")):
            self.trait(f"Edition {edition}")
        if isinstance(workspace.get("members"), list):
            self.trait(
                "Workspace: "
                + ", ".join(str(item) for item in workspace["members"][:6])
            )
        self.package.private = meta.get("publish") is False


class GoMod(Manifest):
    files = ("go.mod",)
    language = "Go"
    registry = "go"
    runtime_key = "require"

    def directive(self, keyword: str) -> list[tuple[int, str]]:
        """(line, text) for each entry of a single-line or parenthesised go.mod directive."""
        out, inside = [], False
        for number, line in self.numbered():
            stripped = line.strip()
            if inside:
                if stripped == ")":
                    inside = False
                elif stripped:
                    out.append((number, stripped))
            elif stripped.startswith(keyword + " ("):
                inside = True
            elif stripped.startswith(keyword + " "):
                out.append((number, stripped[len(keyword) :].strip()))
        return out

    def parse(self) -> None:
        self.package.name = self.search(r'^module\s+"?([^\s"]+)')
        if go := self.search(r"^go\s+(\S+)"):
            self.require(f"Go {go}")
        if toolchain := self.search(r"^toolchain\s+(\S+)"):
            self.trait(f"Toolchain {toolchain}")
        for number, line in self.directive("require"):
            source, _, comment = line.partition("//")
            parts = source.split()
            if len(parts) < 2:
                continue
            if "indirect" in comment:
                self.add(
                    parts[0],
                    parts[1],
                    section="// indirect",
                    group="indirect",
                    label="Indirect dependencies",
                    line=number,
                )
            else:
                self.add(parts[0], parts[1], line=number)
        for number, line in self.directive("replace"):
            if "=>" in line:
                old, new = (
                    part.split()[0] for part in line.split("=>", 1) if part.split()
                )
                self.add(
                    old,
                    section="replace",
                    group="other",
                    label="Replaced modules",
                    note=f"replaced by {new}",
                    line=number,
                )


# ---------------------------------------------------------------------------------------------------
# JVM: Maven, Gradle, sbt, Clojure


class JvmManifest(Manifest):
    registry = "maven"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        parts = name.split(":")
        if len(parts) < 2 or name.startswith("libs."):
            return ""
        return f"https://central.sonatype.com/artifact/{quote(parts[0])}/{quote(parts[1].split('_<')[0])}"


class Pom(JvmManifest):
    files = ("pom.xml",)
    language = "Maven"

    def parse(self) -> None:
        if "<!DOCTYPE" in self.text.upper():
            return
        root = ET.fromstring(self.text)
        for element in root.iter():
            element.tag = element.tag.split("}", 1)[-1]
        package = self.package
        package.name = ":".join(
            filter(None, (root.findtext("groupId"), root.findtext("artifactId")))
        )
        package.version = root.findtext("version") or ""
        package.license = root.findtext("licenses/license/name") or ""
        package.maintainers = [
            name
            for developer in root.findall("developers/developer")
            if (
                name := person(
                    {
                        "name": developer.findtext("name")
                        or developer.findtext("id")
                        or "",
                        "email": developer.findtext("email") or "",
                        "url": developer.findtext("url") or "",
                    }
                )
            )
        ]
        properties = {
            child.tag: (child.text or "").strip()
            for child in root.findall("properties/*")
        }
        if (
            java := properties.get("maven.compiler.release")
            or properties.get("maven.compiler.source")
            or properties.get("java.version")
        ):
            self.require(f"Java {java}")
        for dep in root.findall("dependencies/dependency"):
            version = re.sub(
                r"\$\{([^}]+)\}",
                lambda m: properties.get(m[1], m[0]),
                dep.findtext("version") or "",
            )
            artifact = dep.findtext("artifactId") or ""
            name = ":".join(filter(None, (dep.findtext("groupId"), artifact)))
            scope = dep.findtext("scope") or "compile"
            note = "optional" if dep.findtext("optional") == "true" else ""
            if scope == "compile":
                self.add(name, version, note=note, near=f"<artifactId>{artifact}")
            else:
                self.add(
                    name,
                    version,
                    section=f"<scope>{scope}</scope>",
                    group="test" if scope == "test" else "other",
                    label=f"{scope.capitalize()} scope",
                    note=note,
                    near=f"<artifactId>{artifact}",
                )
        if (packaging := root.findtext("packaging")) and packaging != "jar":
            self.trait(f"Packaging {packaging}")

    def locate(self, name: str, near: str = "") -> int:
        # Maven names are group:artifact; the file spells the artifact on its own line.
        if near:
            return next(
                (index + 1 for index, line in enumerate(self.lines) if near in line), 0
            )
        return super().locate(name, near)


class Gradle(JvmManifest):
    files = ("build.gradle", "build.gradle.kts")
    language = "Gradle"
    runtime_key = "implementation / api"
    CONFIG = re.compile(
        r"\b(api|implementation|compileOnly|runtimeOnly|compileOnlyApi|annotationProcessor|kapt|ksp|"
        r"testImplementation|testRuntimeOnly|testCompileOnly|testFixturesImplementation)\s*\(?\s*"
        r'(?:["\']([^"\']+:[^"\']+)["\']|(\w*[Ll]ibs(?:\.[\w-]+)+)|project\s*\(\s*(?:path\s*[:=]\s*)?["\']:?([^"\']+)["\'])'
    )
    LABELS = {
        "compileOnly": "Compile-only",
        "compileOnlyApi": "Compile-only (API)",
        "runtimeOnly": "Runtime-only",
        "annotationProcessor": "Annotation processors",
        "kapt": "Annotation processors",
        "ksp": "Symbol processors",
    }

    def parse(self) -> None:
        for number, line in self.numbered():
            for kind, coordinate, alias, project in self.CONFIG.findall(line):
                if project:
                    self.add(
                        project,
                        section="project()",
                        group="other",
                        label="Projects in this repository",
                        line=number,
                    )
                    continue
                if coordinate:
                    name, version = (
                        coordinate.rsplit(":", 1)
                        if coordinate.count(":") >= 2
                        else (coordinate, "")
                    )
                else:
                    # Version-catalog aliases: libs.jackson.core and catalogLibs.jackson-core name the same kind of entry.
                    name, version = "libs." + alias.split(".", 1)[1], ""
                if kind in ("api", "implementation"):
                    self.add(
                        name, version, note="api" if kind == "api" else "", line=number
                    )
                elif kind.startswith("test"):
                    self.add(
                        name,
                        version,
                        section=kind,
                        group="test",
                        label="Test dependencies",
                        line=number,
                    )
                else:
                    build = kind in ("kapt", "ksp", "annotationProcessor")
                    self.add(
                        name,
                        version,
                        section=kind,
                        group="build" if build else "other",
                        label=self.LABELS.get(kind, kind),
                        line=number,
                    )
        if java := (
            self.search(r"jvmToolchain\s*\(\s*(\d+)")
            or self.search(r"JavaVersion\.VERSION_(\d+(?:_\d+)?)")
            or self.search(r"JavaLanguageVersion\.of\(\s*(\d+)")
        ):
            self.require(f"Java {java.replace('_', '.')}")
        if kotlin := re.search(
            r'kotlin\(\s*"(jvm|multiplatform|android)"\s*\)\s*version\s*"([^"]+)"',
            self.text,
        ):
            self.require(f"Kotlin {kotlin[2]}")
        if re.search(
            r'kotlin\(\s*"multiplatform"\s*\)|org\.jetbrains\.kotlin\.multiplatform|kotlin\.multiplatform',
            self.text,
        ):
            self.trait("Kotlin Multiplatform")
        self.package.name = self.search(r'^group\s*=\s*["\']([^"\']+)')
        self.package.version = self.search(r'^version\s*=\s*["\']([^"\']+)')


class VersionCatalog(JvmManifest):
    """Gradle's gradle/libs.versions.toml. Its entries stand in for `libs.*` aliases in the build files."""

    files = ("libs.versions.toml",)
    language = "Gradle"
    runtime_key = "[libraries]"

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        versions = {
            key: value
            for key, value in as_table(config.get("versions")).items()
            if isinstance(value, str)
        }
        self.package.name = "Gradle version catalog"
        for alias, spec in as_table(config.get("libraries")).items():
            if isinstance(spec, str):
                module, _, version = (
                    spec.rpartition(":") if spec.count(":") >= 2 else (spec, "", "")
                )
            elif isinstance(spec, dict):
                module = as_text(spec.get("module")) or ":".join(
                    filter(
                        None, (as_text(spec.get("group")), as_text(spec.get("name")))
                    )
                )
                version = spec.get("version")
                if isinstance(version, dict):
                    version = versions.get(as_text(version.get("ref")), "")
                elif isinstance(spec.get("version.ref"), str):
                    version = versions.get(spec["version.ref"], "")
            else:
                continue
            self.add(
                module,
                as_text(version),
                note=f"alias {alias}",
                line=self.locate(alias, "[libraries]"),
            )
        for bundle, members in as_table(config.get("bundles")).items():
            if isinstance(members, list):
                self.add(
                    f"bundles.{bundle}",
                    note="bundle " + ", ".join(str(item) for item in members),
                    line=self.locate(bundle, "[bundles]"),
                )


class Sbt(JvmManifest):
    files = ("build.sbt",)
    language = "Scala"
    runtime_key = "libraryDependencies"

    def parse(self) -> None:
        if scala := self.search(r'scalaVersion\s*:=\s*"([^"]+)"'):
            self.require(f"Scala {scala}")
        for number, line in self.numbered():
            for group, cross, artifact, version, scope in re.findall(
                r'"([\w.\-]+)"\s*(%%?%?)\s*"([\w.\-]+)"\s*%\s*"([^"]+)"(?:\s*%\s*"?(\w+)"?)?',
                line,
            ):
                name = f"{group}:{artifact}" + ("_<scala>" if cross == "%%" else "")
                if scope:
                    self.add(
                        name,
                        version,
                        section=f"% {scope}",
                        group="test" if scope.casefold() == "test" else "other",
                        label=f"{scope.capitalize()} scope",
                        line=number,
                    )
                else:
                    self.add(name, version, line=number)


class DepsEdn(Manifest):
    files = ("deps.edn",)
    language = "Clojure"
    registry = "clojars"
    runtime_key = ":deps"

    def parse(self) -> None:
        top = re.search(r":deps\s*\{(.*?)\}\s*(?::aliases|\}\s*$)", self.text, re.S)
        for name, version in re.findall(
            r"([\w.\-]+/[\w.\-]+)\s*\{[^}]*?:(?:mvn/version|git/tag|git/sha)\s*\"([^\"]+)\"",
            top[1] if top else self.text,
        ):
            self.add(name, version[:12], near=":deps")


class Leiningen(Manifest):
    files = ("project.clj",)
    language = "Clojure"
    registry = "clojars"
    runtime_key = ":dependencies"

    def parse(self) -> None:
        if head := re.search(r"\(defproject\s+([\w.\-/]+)\s+\"([^\"]+)\"", self.text):
            self.package.name, self.package.version = head[1], head[2]
        block = re.search(r":dependencies\s*\[(.*?)\]\s*(?::|\)|$)", self.text, re.S)
        for name, version in re.findall(
            r"\[([\w.\-/]+)\s+\"([^\"]+)\"", block[1] if block else ""
        ):
            if name == "org.clojure/clojure":
                self.require(f"Clojure {version}")
            else:
                self.add(name, version, near=":dependencies")


# ---------------------------------------------------------------------------------------------------
# .NET


class XmlManifest(Manifest):
    def root(self) -> ET.Element | None:
        if "<!DOCTYPE" in self.text.upper():
            return None
        root = ET.fromstring(self.text)
        for element in root.iter():
            element.tag = element.tag.split("}", 1)[-1]
        return root


class DotNetProject(XmlManifest):
    suffixes = (".csproj", ".fsproj", ".vbproj")
    language = ".NET"
    registry = "nuget"
    runtime_key = "PackageReference"

    def parse(self) -> None:
        root = self.root()
        if root is None:
            return
        package = self.package
        package.name = (
            root.findtext(".//PackageId")
            or root.findtext(".//AssemblyName")
            or self.filename.rsplit(".", 1)[0]
        )
        package.version = (
            root.findtext(".//Version") or root.findtext(".//VersionPrefix") or ""
        )
        package.license = root.findtext(".//PackageLicenseExpression") or ""
        package.authors = people(root.findtext(".//Authors"))
        frameworks = (
            root.findtext(".//TargetFrameworks")
            or root.findtext(".//TargetFramework")
            or ""
        )
        for framework in filter(None, (item.strip() for item in frameworks.split(";"))):
            self.require(f".NET {framework}")
        if lang := root.findtext(".//LangVersion"):
            self.trait(
                f"C# {lang}"
                if self.filename.endswith(".csproj")
                else f"Language version {lang}"
            )
        package.private = (root.findtext(".//IsPackable") or "").casefold() == "false"
        for dep in root.iter("PackageReference"):
            name = dep.get("Include") or dep.get("Update")
            if not name:
                continue
            version = dep.get("Version") or dep.findtext("Version") or ""
            if (
                dep.get("PrivateAssets") or dep.findtext("PrivateAssets") or ""
            ).casefold() == "all":
                self.add(
                    name,
                    version,
                    section='PrivateAssets="all"',
                    group="build",
                    label="Build-only packages",
                    near=f'"{name}"',
                )
            else:
                self.add(name, version, near=f'"{name}"')
        for ref in root.iter("ProjectReference"):
            if include := ref.get("Include"):
                project = (
                    include.replace("\\", "/").rsplit("/", 1)[-1].rsplit(".", 1)[0]
                )
                self.add(
                    project,
                    section="ProjectReference",
                    group="other",
                    label="Projects in this repository",
                    near=project,
                )


class CentralPackages(XmlManifest):
    """Directory.Packages.props: versions for every project's PackageReference, kept in one place."""

    files = ("Directory.Packages.props",)
    language = ".NET"
    registry = "nuget"
    runtime_key = "PackageVersion"

    def parse(self) -> None:
        root = self.root()
        if root is None:
            return
        self.package.name = "Central package versions"
        for item in root.iter("PackageVersion"):
            if name := item.get("Include"):
                self.add(name, item.get("Version") or "", near=f'"{name}"')


# ---------------------------------------------------------------------------------------------------
# Ruby, Dart, Crystal, Elixir, Gleam, Swift


class Gemspec(Manifest):
    suffixes = (".gemspec",)
    language = "Ruby"
    registry = "rubygems"
    runtime_key = "add_dependency"
    DEPENDENCY = (
        r'add_{}dependency\s*\(?\s*["\']([^"\']+)["\']((?:\s*,\s*["\'][^"\']+["\'])*)'
    )

    def parse(self) -> None:
        self.describe(
            dict(
                re.findall(
                    r'\b\w+\.(name|version|license|author)\s*=\s*["\']([^"\']+)["\']',
                    self.text,
                )
            )
        )
        if authors := re.search(r"\.authors\s*=\s*\[([^\]]*)\]", self.text):
            self.package.authors = people(
                re.findall(r'["\']([^"\']+)["\']', authors[1])
            )
        for number, line in self.numbered():
            for name, rules in re.findall(
                self.DEPENDENCY.format("(?:runtime_)?"), line
            ):
                self.add(
                    name, ", ".join(re.findall(r'["\']([^"\']+)', rules)), line=number
                )
            for name, rules in re.findall(self.DEPENDENCY.format("development_"), line):
                self.add(
                    name,
                    ", ".join(re.findall(r'["\']([^"\']+)', rules)),
                    section="add_development_dependency",
                    group="dev",
                    label="Development dependencies",
                    line=number,
                )
        if ruby := self.search(r'required_ruby_version\s*=\s*["\']([^"\']+)'):
            self.require(f"Ruby {ruby}")


class Gemfile(Manifest):
    files = ("Gemfile",)
    language = "Ruby"
    registry = "rubygems"
    runtime_key = "gem"
    low_priority = True

    def parse(self) -> None:
        group = ""
        for number, line in self.numbered():
            stripped = line.strip()
            if match := re.match(r"group\s+(.+?)\s+do\b", stripped):
                group = ", ".join(re.findall(r":(\w+)", match[1]))
            elif stripped == "end":
                group = ""
            elif gem := re.match(
                r'gem\s+["\']([^"\']+)["\'](?:\s*,\s*["\']([^"\']+)["\'])?', stripped
            ):
                if group:
                    self.add(
                        gem[1],
                        gem[2] or "",
                        section=f"group :{group}",
                        group=group_for(group),
                        label=f"Group “{group}”",
                        line=number,
                    )
                else:
                    self.add(gem[1], gem[2] or "", line=number)
            elif ruby := re.match(r'ruby\s+["\']([^"\']+)', stripped):
                self.require(f"Ruby {ruby[1]}")


class YamlManifest(Manifest):
    """Pubspec and shard files: simple YAML, read line by line so every entry's line is exact."""

    def mapping(self, key: str) -> list[tuple[int, str, str]]:
        """(line, name, version or source kind) for each child of a top-level `key:` mapping."""
        out: list[list[Any]] = []
        inside = False
        for number, line in self.numbered():
            if re.match(rf"^{re.escape(key)}:\s*(?:#.*)?$", line):
                inside = True
                continue
            if not inside:
                continue
            if line and not line[0].isspace() and not line.startswith("#"):
                break
            if match := re.match(r"^  ([\w.-]+):\s*(.*?)\s*(?:#.*)?$", line):
                out.append([number, match[1], match[2].strip("\"'")])
            elif out and (
                match := re.match(
                    r"^\s{4,}(version|github|git|path|hosted|sdk|gitlab):\s*(.+?)\s*$",
                    line,
                )
            ):
                if match[1] == "version" or not out[-1][2]:
                    out[-1][2] = (
                        match[2].strip("\"'") if match[1] == "version" else match[1]
                    )
        return [tuple(item) for item in out]

    def field(self, key: str) -> str:
        return self.search(rf"^{key}:[ \t]*([^\n#]+)").strip("\"'")


class Pubspec(YamlManifest):
    files = ("pubspec.yaml",)
    language = "Dart"
    registry = "pub"

    def parse(self) -> None:
        self.package.name, self.package.version = (
            self.field("name"),
            self.field("version"),
        )
        for number, name, version in self.mapping("dependencies"):
            if name == "flutter":
                self.trait("Flutter")
            self.add(name, version, line=number)
        for number, name, version in self.mapping("dev_dependencies"):
            self.add(
                name,
                version,
                section="dev_dependencies",
                group="dev",
                label="Development dependencies",
                line=number,
            )
        for number, name, version in self.mapping("dependency_overrides"):
            self.add(
                name,
                version,
                section="dependency_overrides",
                group="other",
                label="Overrides",
                line=number,
            )
        for _, name, version in self.mapping("environment"):
            self.require(f"{'Dart' if name == 'sdk' else name.capitalize()} {version}")
        self.package.private = bool(
            re.search(r"^publish_to:\s*['\"]?none", self.text, re.M)
        )


class Shards(YamlManifest):
    files = ("shard.yml",)
    language = "Crystal"

    def parse(self) -> None:
        for key in ("name", "version", "license"):
            setattr(self.package, key, self.field(key))
        if block := re.search(r"^authors:\s*\n((?:\s+-[^\n]*\n?)*)", self.text, re.M):
            self.package.authors = people(re.findall(r"-\s*([^\n]+)", block[1]))
        for number, name, version in self.mapping("dependencies"):
            self.add(name, version, line=number)
        for number, name, version in self.mapping("development_dependencies"):
            self.add(
                name,
                version,
                section="development_dependencies",
                group="dev",
                label="Development dependencies",
                line=number,
            )
        if crystal := self.field("crystal"):
            self.require(f"Crystal {crystal}")


class Mix(Manifest):
    files = ("mix.exs",)
    language = "Elixir"
    registry = "hex"
    runtime_key = "deps"

    def parse(self) -> None:
        self.package.name = self.search(r"app:\s*:(\w+)")
        if maintainers := re.search(r"maintainers:\s*\[([^\]]*)\]", self.text):
            self.package.maintainers = people(re.findall(r'"([^"]+)"', maintainers[1]))
        self.package.version = self.search(r'version:\s*"([^"]+)"')
        if elixir := self.search(r'elixir:\s*"([^"]+)"'):
            self.require(f"Elixir {elixir}")
        for number, line in self.numbered():
            for name, version, options in re.findall(
                r"\{:(\w+)\s*,\s*(?:\"([^\"]+)\")?([^}]*)\}", line
            ):
                if not version and "github:" in options:
                    version = "git"
                note = "optional" if re.search(r"optional:\s*true", options) else ""
                if only := re.search(r"only:\s*(\[[^\]]*\]|:\w+)", options):
                    envs = ", ".join(re.findall(r":(\w+)", only[1]))
                    self.add(
                        name,
                        version,
                        note=note,
                        section=f"only: {envs}",
                        group="test" if envs == "test" else "dev",
                        label=f"Only in {envs}",
                        line=number,
                    )
                else:
                    self.add(name, version, note=note, line=number)


class Gleam(Manifest):
    files = ("gleam.toml",)
    language = "Gleam"
    registry = "hex"

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        self.describe(config)
        if gleam := as_text(config.get("gleam")):
            self.require(f"Gleam {gleam}")
        if target := as_text(config.get("target")):
            self.trait(f"Target {target}")
        self.add_all(config.get("dependencies") or {}, near="[dependencies]")
        self.add_all(
            config.get("dev-dependencies") or {},
            section="dev-dependencies",
            group="dev",
            label="Development dependencies",
            near="[dev-dependencies]",
        )


class Swift(Manifest):
    files = ("Package.swift",)
    language = "Swift"

    @classmethod
    def registry_url(cls, name: str, version: str) -> str:
        return name if name.startswith("https://") else ""

    def parse(self) -> None:
        if tools := self.search(r"swift-tools-version:\s*([\d.]+)"):
            self.require(f"Swift tools {tools}")
        self.package.name = self.search(r'Package\(\s*name:\s*"([^"]+)"')
        for number, line in self.numbered():
            for url, rule in re.findall(
                r'\.package\(\s*(?:name:\s*"[^"]*"\s*,\s*)?url:\s*"([^"]+)"\s*,\s*([^)]*)\)',
                line,
            ):
                version = re.search(r'"([^"]+)"', rule)
                kind = re.match(r"\s*\.?(\w+)", rule)
                prefix = {
                    "from": "from ",
                    "branch": "branch ",
                    "revision": "revision ",
                    "upToNextMinor": "~",
                }.get(kind[1] if kind else "", "")
                self.add(
                    url, f"{prefix}{version[1] if version else ''}".strip(), line=number
                )
        for platform, version in re.findall(
            r"\.(macOS|iOS|tvOS|watchOS|linux|visionOS)\(\s*\.v([\d_]+)", self.text
        ):
            self.require(f"{platform} {version.replace('_', '.')}")


# ---------------------------------------------------------------------------------------------------
# Lua and Luau


class Rockspec(Manifest):
    suffixes = (".rockspec",)
    language = "Lua"
    registry = "luarocks"

    def parse(self) -> None:
        self.package.name = self.search(r'^package\s*=\s*["\']([^"\']+)')
        self.package.version = self.search(r'^version\s*=\s*["\']([^"\']+)')
        self.package.maintainers = people(
            [self.search(r'maintainer\s*=\s*["\']([^"\']+)')]
        )
        block = re.search(r"^dependencies\s*=\s*\{(.*?)\}", self.text, re.M | re.S)
        for dep in re.findall(r'["\']([^"\']+)["\']', block[1] if block else ""):
            name, version = name_and_version(dep)
            if name == "lua":
                self.require(f"Lua {version}")
            else:
                self.add(name, version, near="dependencies")


class Lit(Manifest):
    """Luvit's package.lua."""

    files = ("package.lua",)
    language = "Lua"
    registry = "lit"

    def parse(self) -> None:
        for key in ("name", "version", "license"):
            setattr(self.package, key, self.search(rf'\b{key}\s*=\s*["\']([^"\']+)'))
        block = re.search(r"\bdependencies\s*=\s*\{(.*?)\}", self.text, re.S)
        for dep in re.findall(r'["\']([^"\']+)["\']', block[1] if block else ""):
            source, _, version = dep.partition("@")
            self.add(source, version, near="dependencies")


class Wally(Manifest):
    files = ("wally.toml",)
    language = "Luau"
    registry = "wally"

    def packages(self, table: Any, **options: Any) -> None:
        for alias, spec in as_table(table).items():
            if isinstance(spec, str) and "@" in spec:
                source, version = spec.rsplit("@", 1)
                same = alias.casefold() == source.rsplit("/", 1)[-1].casefold()
                self.add(source, version, note="" if same else f"as {alias}", **options)

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        meta = as_table(config.get("package"))
        self.describe(meta)
        if realm := as_text(meta.get("realm")):
            self.trait(f"Realm {realm}")
        self.packages(config.get("dependencies"), near="[dependencies]")
        self.packages(config.get("shared-dependencies"), near="[shared-dependencies]")
        self.packages(
            config.get("server-dependencies"),
            section="server-dependencies",
            group="optional",
            label="Server dependencies",
            near="[server-dependencies]",
        )
        self.packages(
            config.get("dev-dependencies"),
            section="dev-dependencies",
            group="dev",
            label="Development dependencies",
            near="[dev-dependencies]",
        )


class Pesde(Manifest):
    files = ("pesde.toml",)
    language = "Luau"
    registry = "pesde"

    def packages(self, table: Any, **options: Any) -> None:
        for alias, spec in as_table(table).items():
            spec = as_table(spec)
            source = (
                as_text(spec.get("name") or spec.get("wally") or spec.get("repo"))
                or alias
            )
            version = as_text(spec.get("version")) or ("git" if "repo" in spec else "")
            notes = [f"as {alias}"] if source.rsplit("/", 1)[-1] != alias else []
            if "wally" in spec:
                notes.append("from Wally")
            self.add(source, version, note=", ".join(notes), near=alias, **options)

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        self.describe(as_table(config.get("package")) or config)
        if environment := as_text(as_table(config.get("target")).get("environment")):
            self.trait(f"Runs on {environment}")
        self.packages(config.get("dependencies"))
        self.packages(
            config.get("peer_dependencies"),
            section="peer_dependencies",
            group="peer",
            label="Peer dependencies",
        )
        self.packages(
            config.get("dev_dependencies"),
            section="dev_dependencies",
            group="dev",
            label="Development dependencies",
        )


class Rokit(Manifest):
    """rokit.toml: the toolchain a Luau project pins, rather than its dependencies."""

    files = ("rokit.toml",)
    language = "Luau"
    runtime_key = "[tools]"
    low_priority = True

    def parse(self) -> None:
        self.package.name = "Toolchain (Rokit)"
        for tool, spec in as_table(tomllib.loads(self.text).get("tools")).items():
            if isinstance(spec, str):
                self.require(f"{tool} {spec.partition('@')[2]}")


# ---------------------------------------------------------------------------------------------------
# D, Haxe, C/C++ packages, Zig, V, Nim, Julia, R, Haskell, OCaml, Racket


class Dub(Manifest):
    files = ("dub.json", "dub.sdl")
    language = "D"
    registry = "dub"

    def parse(self) -> None:
        if self.filename == "dub.json":
            fields = msgspec.json.decode(self.text)
            self.describe(fields)
            self.add_all(fields.get("dependencies") or {}, near='"dependencies"')
            if target := as_text(fields.get("targetType")):
                self.trait(f"Target {target}")
            return
        for key in ("name", "version", "license"):
            setattr(self.package, key, self.search(rf'^{key}\s+"([^"]+)"'))
        if authors := re.search(r"^authors\s+(.+)$", self.text, re.M):
            self.package.authors = people(re.findall(r'"([^"]+)"', authors[1]))
        for number, line in self.numbered():
            if match := re.match(
                r'^dependency\s+"([^"]+)"(?:[^\n]*?version="([^"]+)")?', line
            ):
                self.add(match[1], match[2] or "", line=number)


class Haxelib(Manifest):
    files = ("haxelib.json",)
    language = "Haxe"
    registry = "haxelib"

    def parse(self) -> None:
        fields = msgspec.json.decode(self.text)
        self.describe(fields)
        self.add_all(fields.get("dependencies") or {}, near='"dependencies"')


class Vcpkg(Manifest):
    files = ("vcpkg.json",)
    language = "C/C++"
    registry = "vcpkg"

    def parse(self) -> None:
        fields = msgspec.json.decode(self.text)
        self.describe(fields)
        self.package.version = as_text(
            fields.get("version")
            or fields.get("version-semver")
            or fields.get("version-string")
        )
        for dep in fields.get("dependencies") or []:
            if isinstance(dep, str):
                self.add(dep, near=f'"{dep}"')
            elif isinstance(dep, dict) and (name := as_text(dep.get("name"))):
                notes = []
                if dep.get("features"):
                    notes.append(
                        "features "
                        + ", ".join(
                            str(
                                item
                                if isinstance(item, str)
                                else as_table(item).get("name")
                            )
                            for item in dep["features"][:6]
                        )
                    )
                if platform := as_text(dep.get("platform")):
                    notes.append(f"only {platform}")
                minimum = as_text(dep.get("version>="))
                self.add(
                    name,
                    f">={minimum}" if minimum else "",
                    note=", ".join(notes),
                    near=f'"{name}"',
                )


class Zig(Manifest):
    files = ("build.zig.zon",)
    language = "Zig"
    runtime_key = ".dependencies"

    def parse(self) -> None:
        self.package.name = self.search(r"\.name\s*=\s*\.?\"?([\w-]+)")
        self.package.version = self.search(r'\.version\s*=\s*"([^"]+)"')
        if zig := self.search(r'\.minimum_zig_version\s*=\s*"([^"]+)"'):
            self.require(f"Zig {zig}")
        block = re.search(r"\.dependencies\s*=\s*\.\{(.*)", self.text, re.S)
        for name, body in re.findall(
            r"\.(@?\"?[\w-]+\"?)\s*=\s*\.\{([^}]*)\}", block[1] if block else ""
        ):
            url = re.search(r'\.url\s*=\s*"([^"]+)"', body)
            self.add(
                name.strip('@"'),
                "path" if ".path" in body else "url" if url else "",
                note=url[1][:120] if url else "",
                near=".dependencies",
            )


class VMod(Manifest):
    files = ("v.mod",)
    language = "V"

    def parse(self) -> None:
        for key in ("name", "version", "license"):
            setattr(self.package, key, self.search(rf"\b{key}:\s*'([^']*)'"))
        block = re.search(r"dependencies:\s*\[([^\]]*)\]", self.text)
        for dep in re.findall(r"'([^']+)'", block[1] if block else ""):
            self.add(dep, near="dependencies")


class Nimble(Manifest):
    suffixes = (".nimble",)
    language = "Nim"
    registry = "nimble"
    runtime_key = "requires"

    def parse(self) -> None:
        self.package.name = self.filename[: -len(".nimble")]
        self.package.version = self.search(r'^version\s*=\s*"([^"]+)"')
        self.package.license = self.search(r'^license\s*=\s*"([^"]+)"')
        self.package.authors = people([self.search(r'^author\s*=\s*"([^"]+)"')])
        for number, line in self.numbered():
            if line.startswith("requires"):
                for dep in re.findall(r'"([^"]+)"', line):
                    name, version = name_and_version(dep)
                    if name.casefold() == "nim":
                        self.require(f"Nim {version}")
                    else:
                        self.add(name, version, line=number)


class Julia(Manifest):
    files = ("Project.toml",)
    language = "Julia"
    registry = "julia"
    runtime_key = "[deps]"

    def parse(self) -> None:
        config = tomllib.loads(self.text)
        self.describe(config)
        compat = {
            key: value
            for key, value in as_table(config.get("compat")).items()
            if isinstance(value, str)
        }
        if "julia" in compat:
            self.require(f"Julia {compat['julia']}")
        for name in as_table(config.get("deps")):
            self.add(name, compat.get(name, ""), near="[deps]")
        for name in as_table(config.get("weakdeps")):
            self.add(
                name,
                compat.get(name, ""),
                section="weakdeps",
                group="optional",
                label="Weak dependencies (extensions)",
                near="[weakdeps]",
            )
        for name in as_table(config.get("extras")):
            self.add(
                name,
                compat.get(name, ""),
                section="extras",
                group="test",
                label="Test and extra targets",
                near="[extras]",
            )


class RDescription(Manifest):
    files = ("DESCRIPTION",)
    language = "R"
    registry = "cran"
    runtime_key = "Imports"

    def items(self, fields: dict[str, str], key: str) -> list[tuple[str, str]]:
        return [
            name_and_version(item.strip().replace("(", "").replace(")", ""))
            for item in fields.get(key, "").split(",")
            if item.strip()
        ]

    def parse(self) -> None:
        fields = {
            match[1]: " ".join(match[2].split())
            for match in re.finditer(
                r"^([\w.@-]+):\s*((?:.*)(?:\n[ \t]+.*)*)", self.text, re.M
            )
        }
        self.package.name, self.package.version, self.package.license = (
            fields.get("Package", ""),
            fields.get("Version", ""),
            fields.get("License", ""),
        )
        self.package.maintainers = people([fields.get("Maintainer", "")])
        self.package.authors = people(
            re.findall(
                r'person\(\s*"([^"]+)"\s*,\s*"([^"]+)"', fields.get("Authors@R", "")
            )
            and [
                " ".join(pair)
                for pair in re.findall(
                    r'person\(\s*"([^"]+)"\s*,\s*"([^"]+)"', fields.get("Authors@R", "")
                )
            ]
        )
        for name, version in self.items(fields, "Depends"):
            if name == "R":
                self.require(f"R {version}")
            else:
                self.add(name, version, near="Depends")
        for name, version in self.items(fields, "Imports"):
            self.add(name, version, near="Imports")
        for name, version in self.items(fields, "Suggests"):
            self.add(
                name,
                version,
                section="Suggests",
                group="optional",
                label="Suggested packages",
                near="Suggests",
            )
        for name, version in self.items(fields, "LinkingTo"):
            self.add(
                name,
                version,
                section="LinkingTo",
                group="build",
                label="Linked C/C++ headers",
                near="LinkingTo",
            )


class Cabal(Manifest):
    suffixes = (".cabal",)
    files = ("package.yaml",)
    language = "Haskell"
    registry = "hackage"
    runtime_key = "build-depends"

    def parse(self) -> None:
        for key in ("name", "version", "license"):
            setattr(self.package, key, self.search(rf"^{key}:\s*(\S+)", re.M | re.I))
        self.package.maintainers = people(
            [self.search(r"^maintainer:\s*(.+)$", re.M | re.I)]
        )
        self.package.authors = people([self.search(r"^author:\s*(.+)$", re.M | re.I)])
        if self.filename == "package.yaml":
            block = re.search(
                r"^dependencies:\s*\n((?:\s+-[^\n]*\n?)*)", self.text, re.M
            )
            deps = re.findall(r"-\s*([^\n#]+)", block[1]) if block else []
        else:
            deps = []
            for block in re.findall(
                r"build-depends:\s*((?:.*)(?:\n[ \t]+[^\n:]*(?=\n))*)", self.text, re.I
            ):
                deps += [
                    item for item in block.replace("\n", " ").split(",") if item.strip()
                ]
        for dep in dict.fromkeys(" ".join(item.split()) for item in deps):
            name, version = name_and_version(dep)
            if name == "base":
                self.require(f"GHC base {version}")
            elif name:
                self.add(
                    name,
                    version,
                    near="build-depends"
                    if self.filename != "package.yaml"
                    else "dependencies",
                )


class Opam(Manifest):
    suffixes = (".opam",)
    files = ("dune-project",)
    language = "OCaml"
    registry = "opam"
    runtime_key = "depends"

    def parse(self) -> None:
        if self.filename == "dune-project":
            self.package.name = self.search(r"\(name\s+([\w-]+)\)")
            block = re.search(r"\(depends(.*?)\)\s*(?:\(|$)", self.text, re.S)
            deps = (
                [
                    (dep, " ".join(rule.strip("()").split()) if rule else "")
                    for dep, rule in re.findall(
                        r"\(?\s*([a-z][\w-]*)\s*(\([^)]*\))?", block[1]
                    )
                ]
                if block
                else []
            )
        else:
            self.package.name = self.filename[: -len(".opam")]
            self.package.version = self.search(r'^version:\s*"([^"]+)"')
            for key, field in (("maintainer", "maintainers"), ("authors", "authors")):
                if value := re.search(
                    rf"^{key}:\s*(\[[^\]]*\]|\"[^\"]*\")", self.text, re.M | re.S
                ):
                    setattr(
                        self.package, field, people(re.findall(r'"([^"]+)"', value[1]))
                    )
            block = re.search(r"^depends:\s*\[(.*?)\]", self.text, re.M | re.S)
            deps = [
                (dep, " ".join(rule.replace('"', "").split()))
                for dep, rule in re.findall(
                    r'"([\w-]+)"\s*(?:\{([^}]*)\})?', block[1] if block else ""
                )
            ]
        for name, rule in deps:
            if name == "ocaml":
                self.require(f"OCaml {rule}")
            elif "with-test" in rule:
                self.add(
                    name,
                    rule.replace("with-test", "").strip(" &"),
                    section="with-test",
                    group="test",
                    label="Test dependencies",
                    near="depends",
                )
            elif name and name != "depends":
                self.add(name, rule, near="depends")


class Racket(Manifest):
    files = ("info.rkt",)
    language = "Racket"
    registry = "racket"
    runtime_key = "deps"

    def parse(self) -> None:
        self.package.name = self.search(r'\(define\s+collection\s+"([^"]+)"')
        for key in ("deps", "build-deps"):
            block = re.search(rf"\(define\s+{key}\s+'\((.*?)\)\)", self.text, re.S)
            for dep in re.findall(r'"([^"]+)"', block[1] if block else ""):
                if dep == "base":
                    continue
                if key == "deps":
                    self.add(dep, near="(define deps")
                else:
                    self.add(
                        dep,
                        section="build-deps",
                        group="build",
                        label="Build dependencies",
                        near="(define build-deps",
                    )


# ---------------------------------------------------------------------------------------------------
# C and C++ build files


class CMake(Manifest):
    files = ("CMakeLists.txt",)
    language = "CMake"
    runtime_key = "find_package"
    low_priority = True

    def parse(self) -> None:
        if project := re.search(
            r"\bproject\s*\(\s*([\w.-]+)(?:[^)]*VERSION\s+([\d.]+))?", self.text, re.I
        ):
            self.package.name, self.package.version = project[1], project[2] or ""
        if cmake := self.search(
            r"cmake_minimum_required\s*\(\s*VERSION\s+([\d.]+)", re.I
        ):
            self.require(f"CMake {cmake}")
        if standard := self.search(r"CMAKE_CXX_STANDARD\s+(\d+)") or self.search(
            r"cxx_std_(\d+)"
        ):
            self.require(f"C++ {standard}")
        if standard := self.search(r"CMAKE_C_STANDARD\s+(\d+)") or self.search(
            r"c_std_(\d+)"
        ):
            self.require(f"C {standard}")
        for number, line in self.numbered():
            for name, rest in re.findall(
                r"find_package\s*\(\s*([\w.-]+)([^)]*)", line, re.I
            ):
                version = re.match(r"\s*([\d.]+)", rest)
                self.add(
                    name,
                    version[1] if version else "",
                    note="" if "REQUIRED" in rest.upper() else "optional",
                    line=number,
                )
        for name, body in re.findall(
            r"FetchContent_Declare\s*\(\s*([\w.-]+)([^)]*)\)", self.text, re.I
        ):
            tag = re.search(r"GIT_TAG\s+(\S+)", body)
            self.add(
                name,
                tag[1] if tag else "",
                section="FetchContent_Declare",
                group="build",
                label="Fetched at build time",
                near=name,
            )
        for name in re.findall(r"CPMAddPackage\s*\(\s*\"?([^\s\")]+)", self.text):
            self.add(
                name,
                section="CPMAddPackage",
                group="build",
                label="Fetched at build time",
                near=name,
            )


class Meson(Manifest):
    files = ("meson.build",)
    language = "Meson"
    runtime_key = "dependency()"
    low_priority = True

    def parse(self) -> None:
        self.package.name = self.search(r"project\s*\(\s*'([^']+)'")
        self.package.version = self.search(r"version\s*:\s*'([^']+)'")
        if standard := self.search(r"cpp_std=(?:c|gnu)\+\+(\d+)"):
            self.require(f"C++ {standard}")
        for number, line in self.numbered():
            for name, rest in re.findall(r"dependency\s*\(\s*'([^']+)'([^)]*)\)", line):
                version = re.search(r"version\s*:\s*'([^']+)'", rest)
                optional = "required" in rest and "false" in rest
                self.add(
                    name,
                    version[1] if version else "",
                    note="optional" if optional else "",
                    line=number,
                )


class Xmake(Manifest):
    files = ("xmake.lua",)
    language = "xmake"
    registry = "xrepo"
    runtime_key = "add_requires"
    low_priority = True

    def parse(self) -> None:
        if standard := self.search(r'set_languages\s*\(\s*"(?:c|gnu)\+\+(\d+)'):
            self.require(f"C++ {standard}")
        for number, line in self.numbered():
            for dep in re.findall(r'add_requires\s*\(\s*"([^"]+)"', line):
                name, version = name_and_version(dep)
                self.add(name, version, line=number)


class Conan(Manifest):
    files = ("conanfile.txt", "conanfile.py")
    language = "C/C++"
    registry = "conan"
    runtime_key = "requires"

    def reference(self, ref: str, kind: str, number: int) -> None:
        name, _, version = ref.partition("/")
        if kind == "requires":
            self.add(name, version.split("@", 1)[0], line=number)
        else:
            self.add(
                name,
                version.split("@", 1)[0],
                section=kind,
                group="build",
                label="Build tools",
                line=number,
            )

    def parse(self) -> None:
        section = ""
        for number, line in self.numbered():
            stripped = line.strip()
            if self.filename == "conanfile.txt":
                if stripped.startswith("["):
                    section = stripped.strip("[]")
                elif (
                    stripped
                    and not stripped.startswith("#")
                    and section in ("requires", "tool_requires", "build_requires")
                ):
                    self.reference(stripped, section, number)
                continue
            for kind, ref in re.findall(
                r"self\.(requires|tool_requires|build_requires)\(\s*[\"']([^\"']+)",
                stripped,
            ):
                self.reference(ref, kind, number)
            if match := re.match(r"(requires|tool_requires)\s*=\s*\(?(.*)", stripped):
                for ref in re.findall(r"[\"']([^\"']+)[\"']", match[2]):
                    self.reference(ref, match[1], number)


# ---------------------------------------------------------------------------------------------------

PARSERS: tuple[type[Manifest], ...] = (
    PyProject,
    SetupCfg,
    SetupPy,
    Requirements,
    Pipfile,
    PackageJson,
    Deno,
    Composer,
    Cargo,
    GoMod,
    Pom,
    Gradle,
    VersionCatalog,
    Sbt,
    DepsEdn,
    Leiningen,
    DotNetProject,
    CentralPackages,
    Gemspec,
    Gemfile,
    Pubspec,
    Shards,
    Mix,
    Gleam,
    Swift,
    Rockspec,
    Lit,
    Wally,
    Pesde,
    Rokit,
    Dub,
    Haxelib,
    Vcpkg,
    Zig,
    VMod,
    Nimble,
    Julia,
    RDescription,
    Cabal,
    Opam,
    Racket,
    CMake,
    Meson,
    Xmake,
    Conan,
)
# For the About page: every file name read, plus the requirements-file pattern.
KNOWN_FILES = frozenset(name for parser in PARSERS for name in parser.files) | {
    "requirements*.txt"
}
KNOWN_SUFFIXES = tuple(suffix for parser in PARSERS for suffix in parser.suffixes)


def parser_for(path: str) -> type[Manifest] | None:
    return next((parser for parser in PARSERS if parser.reads(path)), None)


def manifest_rank(filename: str) -> int:
    """Real manifests first, build scripts and extra requirements files after."""
    parser = parser_for(filename)
    return (
        1
        if parser is None
        or parser.low_priority
        or (parser is Requirements and filename != "requirements.txt")
        else 0
    )


def solution_projects(text: str, repository: str = "") -> list[str]:
    """Project files a .sln or .slnx names: the one named after the repository first, then other
    library projects, then tests, samples and tools."""
    paths = re.findall(
        r'Project\([^)]*\)\s*=\s*"[^"]*"\s*,\s*"([^"]+\.(?:cs|fs|vb)proj)"', text
    )
    paths += re.findall(r'<Project\s+Path="([^"]+\.(?:cs|fs|vb)proj)"', text)
    paths = [path.replace("\\", "/") for path in dict.fromkeys(paths)]
    side = re.compile(
        r"(?i)test|sample|example|bench|demo|tool|generator|analy[sz]er|experiment|override|internal|playground"
    )
    main = repository.casefold()

    def stem(path: str) -> str:
        return path.rsplit("/", 1)[-1].rsplit(".", 1)[0].casefold()

    return sorted(
        paths,
        key=lambda path: (
            stem(path) != main,
            bool(side.search(path)),
            path.count("/"),
            path,
        ),
    )


def parse_package(file: str, text: str) -> Package | None:
    parser = parser_for(file)
    if parser is None:
        return None
    manifest = parser(file, text)
    try:
        manifest.parse()
    except (
        ValueError,
        TypeError,
        AttributeError,
        SyntaxError,
        RecursionError,
        KeyError,
        IndexError,
        configparser.Error,
        ET.ParseError,
    ):
        return None
    return manifest.result()
