"""Discord component embeds (components v2) for a library, and their HTML preview."""

from __future__ import annotations

import re
from html import escape

from shelf import config

FORMATS = {
    "full": "Full profile",
    "compact": "Compact",
    "thumbnail": "Logo thumbnail",
    "gallery": "Logo gallery",
    "quick-start": "Quick start",
    "activity": "Repository activity",
    "people": "People",
    "banner": "Banner card",
    "health": "Health score",
    "health-breakdown": "Health breakdown",
    "health-badge": "Health badge",
}
TONES = {"good": 0x3BA55D, "warn": 0xF0A020, "bad": 0xED4245}
# The catalog's health signals, heaviest first, with the names its Health tab uses.
SIGNALS = (
    ("recency", "Last maintenance"),
    ("development", "Development pace"),
    ("people", "Contributors"),
    ("adoption", "Adoption"),
    ("releases", "Releases"),
    ("responsiveness", "Issue handling"),
    ("interest", "Star trend"),
    ("basics", "License & docs"),
)
DIVIDER = {"type": 14, "divider": True, "spacing": 1}


def text(content):
    return {"type": 10, "content": content}


def button(label, url):
    return {"type": 2, "style": 5, "label": label, "url": url}


def section(content, accessory):
    return {"type": 9, "components": [text(content)], "accessory": accessory}


def gallery(url, description):
    return {"type": 12, "items": [{"media": {"url": url}, "description": description}]}


def banner(row):
    return gallery(row["banner"], row["name"] + " banner")


def tone(score):
    return "good" if score >= 60 else "warn" if score >= 35 else "bad"


def meter(score, width=10):
    filled = round(score / 100 * width)
    return "▰" * filled + "▱" * (width - filled)


def health_embed(row, design):
    entry = config.get("ORIGIN", "https://shelf.soheab.com").rstrip("/") + row["href"]
    details = button("Health details", entry + "/health")
    snapshot = row["health"]
    if snapshot is None:
        return {
            "component": {
                "type": 17,
                "components": [
                    text(f"## {row['name']}\n-# {row['repo']}\nNo health score yet."),
                    {"type": 1, "components": [button("View on Shelf", entry)]},
                ],
            }
        }
    score = snapshot["score"]
    summary = " · ".join(part for part in (snapshot["verdict"], snapshot["status"]) if part)
    if design == "health-badge":
        blocks = [
            section(
                f"**{row['name']}** · Health **{score}**/100"
                + (f"\n-# {summary}" if summary else ""),
                details,
            )
        ]
    elif design == "health-breakdown":
        heading = f"## {row['name']}\n-# {row['repo']}"
        bars = "\n".join(
            f"`{meter(snapshot['signals'][key])} {snapshot['signals'][key]:>3}`  {label}"
            for key, label in SIGNALS
            if key in snapshot["signals"]
        )
        blocks = [
            text(heading),
            text(f"**Health {score}**/100" + (f" · {summary}" if summary else "")),
            DIVIDER,
            text(bars or "No signal breakdown yet."),
            {"type": 1, "components": [details, button("GitHub", "https://github.com/" + row["repo"])]},
        ]
    else:
        headline = f"-# HEALTH SCORE\n# {score} / 100" + (f"\n**{summary}**" if summary else "")
        blocks = [
            section(headline, {"type": 11, "media": {"url": row["avatar"]}, "description": row["name"] + " avatar"})
            if row["avatar"]
            else text(headline),
            DIVIDER,
            text(f"**{row['name']}** · {row['repo']}\n-# Scored on maintenance, contributors, adoption, releases and issue handling."),
            {"type": 1, "components": [details, button("View on Shelf", entry)]},
        ]
    return {"component": {"type": 17, "accent_color": TONES[tone(score)], "components": blocks}}


def people_embed(row):
    people = row["people"]
    blocks = [text(f"## {row['name']} · People\n-# {row['repo']}")]
    for label, entries in (
        ("Maintainers", people["maintainers"]),
        ("Most active contributors", people["contributors"]),
    ):
        if not entries:
            continue
        lines = []
        for person in entries:
            line = f"[@{person['login']}]({person['profile']})"
            if commits := person["commits"]:
                suffix = "s" if commits != 1 else ""
                line += f" · [{commits} commit{suffix}]({person['history']})"
            lines.append(line)
        blocks.append(text(f"### {label}\n" + "\n".join(lines)))

    if len(blocks) == 1:
        blocks.append(text("No maintainer or contributor data yet."))
    elif any(person["commits"] for group in ("maintainers", "contributors") for person in people[group]):
        scope = "Up to 100 sampled commits" if people["sampled"] else "Full commit history"
        branch = people["branch"].replace("`", "")
        scope += " on the default branch" + (f" `{branch}`" if branch else "")
        if bounds := people["bounds"]:
            estimate = ", estimated" if people["estimated"] else ""
            scope += f" · {bounds['since'][:10]} to {bounds['until'][:10]} (UTC{estimate})"
        else:
            scope += " · Past year at collection"
        blocks.insert(1, text(f"-# {scope}"))

    blocks.append({"type": 1, "components": [
        button("View on Shelf", config.get("ORIGIN", "https://shelf.soheab.com").rstrip("/") + row["href"]),
        button("Repository", "https://github.com/" + row["repo"]),
    ]})
    return {"component": {"type": 17, "components": blocks}}


def make_embed(row, design):
    if design == "people":
        return people_embed(row)
    if design.startswith("health"):
        return health_embed(row, design)
    repo = "https://github.com/" + row["repo"]
    entry = config.get("ORIGIN", "https://shelf.soheab.com").rstrip("/") + row["href"]
    facts = " · ".join(
        part
        for part in (
            row["lang"],
            row["license"],
            row["release"],
            "Archived" if row["archived"] else "",
        )
        if part
    )
    heading = "\n".join(
        part for part in ("## " + row["name"], row["description"], "-# " + row["repo"]) if part
    )
    logo = row["avatar"]
    blocks = [text(heading)]
    if design == "banner":
        facts_line = " · ".join(part for part in (facts, f"{row['stars']:,} stars") if part)
        cover = [banner(row)] if row["banner"] else []
        if not cover and logo:
            blocks[0] = section(
                heading, {"type": 11, "media": {"url": logo}, "description": row["name"] + " avatar"}
            )
        links = [button("GitHub", repo), button("View on Shelf", entry)]
        container = {
            "type": 17,
            "components": [*cover, blocks[0], text("-# " + facts_line), {"type": 1, "components": links}],
        }
        if row["accent"] is not None:
            container["accent_color"] = row["accent"]
        return {"component": container}
    if logo and design in {"full", "thumbnail"}:
        blocks[0] = section(
            heading, {"type": 11, "media": {"url": logo}, "description": row["name"] + " avatar"}
        )
    if row["banner"] and design == "full":
        blocks.insert(0, banner(row))
    if design == "gallery" and row["banner"]:
        blocks.append(banner(row))
    elif logo and design == "gallery":
        blocks.append(gallery(logo, row["name"] + " avatar"))

    stats = f"**{row['stars']:,}** stars"
    if design in {"full", "activity"}:
        if row["forks"] is not None:
            stats += f" · **{row['forks']:,}** forks"
        if row["issues"] is not None:
            stats += f" · [{row['issues']:,} open issues & PRs]({entry}/issues)"
    blocks.append(text("\n".join(part for part in (facts, stats) if part)))

    docs_link = f"[Documentation]({row['docs']})" if row["docs"] else ""
    if design in {"full", "quick-start"} and row["install"]:
        setup = "### Get started\n```sh\n" + row["install"] + "\n```"
        if docs_link:
            setup += "\n" + docs_link
            docs_link = ""
        blocks.extend([DIVIDER, text(setup)])
    if design in {"full", "activity"}:
        activity = []
        if row["release"]:
            label = "**Latest version · " + row["release"] + "**"
            if row["released"]:
                label += "\n-# " + row["released"]
            activity.append(
                section(label, button("Release", row["release_url"]))
                if row["release_url"]
                else text(label)
            )
        if row["commit"] and row["commit_url"]:
            activity.append(
                section(
                    "**Latest commit**\n-# " + row["commit"], button("Commit", row["commit_url"])
                )
            )
        if row["push"]:
            activity.append(text("-# Last push " + row["push"]))
        if activity:
            blocks.extend([DIVIDER, text("### Repository activity"), *activity])
    if design == "full" and row["features"]:
        blocks.append(text("**Features**\n" + " · ".join(row["features"])))
    if docs_link:
        blocks.append(text(docs_link))
    links = [button("GitHub", repo)]
    if row["homepage"] and design == "full" and row["homepage"] != row["docs"]:
        links.append(button("Website", row["homepage"]))
    links.append(button("View on Shelf", entry))
    blocks.append({"type": 1, "components": links})
    container = {"type": 17, "components": blocks}
    if row["accent"] is not None and design in {"full", "thumbnail", "gallery"}:
        container["accent_color"] = row["accent"]
    return {"component": container}


def count(component):
    return (
        1
        + sum(count(child) for child in component.get("components", []))
        + (count(component["accessory"]) if "accessory" in component else 0)
    )


def markdown(value):
    output = []
    code = None
    for line in value.splitlines():
        if line.startswith("```"):
            if code is None:
                code = []
            else:
                output.append("<pre><code>" + escape("\n".join(code)) + "</code></pre>")
                code = None
            continue
        if code is not None:
            code.append(line)
            continue
        tag, css = "p", ""
        for prefix, heading, style in (
            ("# ", "h2", ""),
            ("## ", "h3", ""),
            ("### ", "h4", ""),
            ("-# ", "p", ' class="site"'),
        ):
            if line.startswith(prefix):
                line, tag, css = line[len(prefix) :], heading, style
                break
        line = re.sub(
            r"\[([^\]]+)\]\((https://[^)]+)\)", r'<a href="\2">\1</a>', escape(line, quote=True)
        )
        line = re.sub(r"\*\*([^*]+)\*\*", r"<strong>\1</strong>", line)
        line = re.sub(r"`([^`]+)`", r"<code>\1</code>", line)
        output.append(f"<{tag}{css}>{line}</{tag}>")
    return "".join(output)


def render(component):
    kind = component["type"]
    if kind == 10:
        return '<div class="text-display">' + markdown(component["content"]) + "</div>"
    if kind == 14:
        return "<hr>"
    if kind == 2:
        return f'<a class="discord-button" href="{escape(component["url"])}">{escape(component["label"])} ↗</a>'
    if kind == 11:
        return f'<img class="thumbnail" src="{escape(component["media"]["url"])}" alt="{escape(component["description"])}" width="64" height="64">'
    if kind == 12:
        item = component["items"][0]
        if item["description"].endswith(" banner"):
            return f'<img class="gallery gallery--banner" src="{escape(item["media"]["url"])}" alt="{escape(item["description"])}" loading="lazy">'
        return f'<img class="gallery" src="{escape(item["media"]["url"])}" alt="{escape(item["description"])}" width="176" height="176">'
    children = "".join(render(child) for child in component.get("components", []))
    if kind == 9:
        return (
            '<div class="discord-section">' + children + render(component["accessory"]) + "</div>"
        )
    if kind == 1:
        return '<div class="discord-actions">' + children + "</div>"
    accent = (
        f' style="--embed-accent:#{component["accent_color"]:06x}"'
        if "accent_color" in component
        else ""
    )
    return f'<article class="embed component-card"{accent}>{children}</article>'
