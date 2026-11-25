"""Read package metadata as data. Package code and build tools are never executed."""

from __future__ import annotations

import ast
import configparser
import json
import re
import tomllib
import xml.etree.ElementTree as ET
from typing import Any

import msgspec


class Package(msgspec.Struct):
    file: str
    name: str = ""
    version: str = ""
    license: str = ""
    authors: list[str] = msgspec.field(default_factory=list)
    maintainers: list[str] = msgspec.field(default_factory=list)
    dependencies: list[str] = msgspec.field(default_factory=list)
    development: list[str] = msgspec.field(default_factory=list)


KNOWN_FILES = {
    "pyproject.toml", "setup.cfg", "setup.py", "package.json", "deno.json",
    "Cargo.toml", "go.mod", "pom.xml", "composer.json", "pubspec.yaml",
    "Gemfile", "build.gradle", "build.gradle.kts", "Package.swift", "mix.exs",
}


def names(value: Any) -> list[str]:
    if isinstance(value, (dict, str)):
        value = [value]
    if not isinstance(value, (tuple, list)):
        return []
    result = []
    for person in value:
        name = person.get("name", "") if isinstance(person, dict) else person
        if isinstance(name, str):
            name = name.split("<", 1)[0].strip()
            if name and "@" not in name:
                result.append(name)
    return result


def dependencies(value: Any) -> list[str]:
    if isinstance(value, dict):
        result = []
        for name, constraint in value.items():
            if isinstance(constraint, dict):
                constraint = constraint.get("version")
            if isinstance(constraint, str) and constraint:
                result.append(f"{name} {constraint}")
            else:
                result.append(name)
        return result
    if isinstance(value, str):
        return [line.strip() for line in value.splitlines() if line.strip() and not line.lstrip().startswith("#")]
    return [item for item in value if isinstance(item, str)] if isinstance(value, (list, tuple)) else []


def strings(value: dict[str, Any], key: str) -> str:
    entry = value.get(key)
    return entry if isinstance(entry, str) else ""


def generic(package: Package, fields: dict[str, Any]) -> None:
    package.name = strings(fields, "name")
    package.version = strings(fields, "version")
    license_value = fields.get("license")
    if isinstance(license_value, dict):
        package.license = strings(license_value, "text") or strings(license_value, "type")
    elif isinstance(license_value, list):
        package.license = ", ".join(item for item in license_value if isinstance(item, str))
    else:
        package.license = strings(fields, "license")
    package.authors = names(fields.get("authors") or fields.get("author"))
    package.maintainers = names(fields.get("maintainers") or fields.get("maintainer"))


def parse_package(file: str, text: str) -> Package | None:
    package = Package(file)
    name = file.rsplit("/", 1)[-1]
    try:
        if name == "pyproject.toml":
            config = tomllib.loads(text)
            poetry = config.get("tool", {}).get("poetry", {})
            fields = dict(poetry) | config.get("project", {})
            generic(package, fields)
            package.dependencies = dependencies(fields.get("dependencies"))
            if "dependencies" not in config.get("project", {}):
                package.dependencies = [dep for dep in package.dependencies if dep.split()[0].casefold() != "python"]
            for groups in (fields.get("optional-dependencies"), config.get("dependency-groups")):
                if isinstance(groups, dict):
                    for group, members in groups.items():
                        package.development.extend(f"{dep} ({group})" for dep in dependencies(members))
        elif name == "setup.cfg":
            config = configparser.ConfigParser(interpolation=None)
            config.read_string(text)
            generic(package, dict(config["metadata"]) if config.has_section("metadata") else {})
            package.dependencies = dependencies(config.get("options", "install_requires", fallback=""))
            if config.has_section("options.extras_require"):
                for group, entries in config.items("options.extras_require"):
                    package.development.extend(f"{dep} ({group})" for dep in dependencies(entries))
        elif name == "setup.py":
            tree = ast.parse(text)
            for node in ast.walk(tree):
                if not isinstance(node, ast.Call):
                    continue
                func = node.func
                if (isinstance(func, ast.Name) and func.id == "setup") or (isinstance(func, ast.Attribute) and func.attr == "setup"):
                    fields = {}
                    for kw in node.keywords:
                        if kw.arg and isinstance(kw.value, (ast.Constant, ast.List, ast.Tuple, ast.Dict)):
                            try:
                                fields[kw.arg] = ast.literal_eval(kw.value)
                            except (ValueError, TypeError):
                                continue
                    generic(package, fields)
                    package.dependencies = dependencies(fields.get("install_requires"))
                    if isinstance(fields.get("extras_require"), dict):
                        for group, entries in fields["extras_require"].items():
                            package.development.extend(f"{dep} ({group})" for dep in dependencies(entries))
                    break
        elif name in ("package.json", "composer.json", "deno.json"):
            fields = json.loads(text)
            generic(package, fields)
            for key in ("dependencies", "peerDependencies", "require", "imports"):
                package.dependencies.extend(dependencies(fields.get(key)))
            for key in ("devDependencies", "optionalDependencies", "require-dev"):
                package.development.extend(dependencies(fields.get(key)))
        elif name == "Cargo.toml":
            fields = tomllib.loads(text)
            workspace = fields.get("workspace", {})
            generic(package, dict(workspace.get("package", {})) | fields.get("package", {}))
            package.dependencies = dependencies(fields.get("dependencies") or workspace.get("dependencies"))
            for key in ("dev-dependencies", "build-dependencies"):
                package.development.extend(dependencies(fields.get(key)))
        elif name == "go.mod":
            module = re.search(r'^module\s+("?[^\s"]+"?)', text, re.M)
            package.name = module[1].strip('"') if module else ""
            for line in re.findall(r"(?m)^require\s+([^\n(]+)$|^require\s*\(\s*\n([\s\S]*?)^\s*\)", text):
                for requirement in (line[0] or line[1]).splitlines():
                    source, _, comment = requirement.partition("//")
                    parts = source.split()
                    if len(parts) >= 2:
                        (package.development if "indirect" in comment else package.dependencies).append(" ".join(parts[:2]))
        elif name == "pom.xml" or name.endswith((".csproj", ".fsproj")):
            if "<!DOCTYPE" in text.upper():
                return None
            root = ET.fromstring(text)
            for element in root.iter():
                element.tag = element.tag.split("}", 1)[-1]
            if name == "pom.xml":
                package.name = ":".join(filter(None, (root.findtext("groupId"), root.findtext("artifactId"))))
                package.version = root.findtext("version") or ""
                package.license = root.findtext("licenses/license/name") or ""
                package.maintainers = [node.text for node in root.findall("developers/developer/name") if node.text]
                for dep in root.findall("dependencies/dependency"):
                    coord = ":".join(filter(None, (dep.findtext("groupId"), dep.findtext("artifactId"), dep.findtext("version"))))
                    (package.development if dep.findtext("scope") == "test" else package.dependencies).append(coord)
            else:
                package.name = root.findtext("PropertyGroup/PackageId") or name.rsplit(".", 1)[0]
                package.version = root.findtext("PropertyGroup/Version") or ""
                package.license = root.findtext("PropertyGroup/PackageLicenseExpression") or ""
                package.authors = names(root.findtext("PropertyGroup/Authors"))
                for dep in root.findall(".//PackageReference"):
                    package.dependencies.append(" ".join(filter(None, (dep.get("Include"), dep.get("Version") or dep.findtext("Version")))))
        elif name == "pubspec.yaml":
            for key in ("name", "version", "license"):
                value = re.search(rf"^{key}:[ \t]*([^\n#]+)", text, re.M)
                if value:
                    setattr(package, key, value[1].strip().strip('"\''))
            for key, target in (("dependencies", package.dependencies), ("dev_dependencies", package.development)):
                group = re.search(rf"^{key}:[ \t]*\n((?:[ \t]+[^\n]*\n?)*)", text, re.M)
                if group:
                    target.extend(re.findall(r"^  ([\w-]+):", group[1], re.M))
        elif name in ("build.gradle", "build.gradle.kts"):
            for kind, coordinate in re.findall(r'\b(api|implementation|runtimeOnly|compileOnly|test\w*)\s*\(?\s*["\']([^"\']+:[^"\']+)["\']', text):
                (package.development if kind.startswith("test") else package.dependencies).append(coordinate)
        elif name == "Package.swift":
            package.dependencies = re.findall(r'\.package\(\s*url:\s*"([^"]+)"', text)
        elif name == "mix.exs":
            package.dependencies = re.findall(r'\{:(\w+),\s*"[^"]+"', text)
        else:
            if name.endswith(".gemspec"):
                generic(package, dict(re.findall(r'\b\w+\.(name|version|license|author)\s*=\s*["\']([^"\']+)["\']', text)))
            package.dependencies = re.findall(r'(?:add(?:_runtime)?_dependency|\bgem)\s*\(?\s*["\']([^"\']+)["\']', text)
            package.development = re.findall(r'add_development_dependency\s*\(?\s*["\']([^"\']+)["\']', text)
    except (ValueError, TypeError, AttributeError, SyntaxError, RecursionError, configparser.Error, ET.ParseError):
        return None
    package.dependencies = list(dict.fromkeys(filter(None, package.dependencies)))[:80]
    package.development = list(dict.fromkeys(filter(None, package.development)))[:80]
    return package if any((package.name, package.version, package.license, package.authors, package.maintainers, package.dependencies, package.development)) else None
