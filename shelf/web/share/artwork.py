"""1200×630 share images for a library, drawn with Pillow."""

from io import BytesIO
from typing import Any

from PIL import Image, ImageDraw, ImageFont

from shelf.paths import STATIC

DESIGNS = {
    "compact": "Compact",
    "logo": "Logo spotlight",
    "stats": "Repository stats",
    "editorial": "Editorial",
    "mono": "Monochrome",
}


def font(size, bold=False):
    name = "DejaVuSans-Bold" if bold else "DejaVuSans"
    return ImageFont.truetype(f"/usr/share/fonts/truetype/dejavu/{name}.ttf", size)


def artwork(row: dict[str, Any], design: str) -> bytes:
    license_name, release, description = row["license"], row["release"], row["description"]
    accent = "#bd91ff" if row["accent"] is not None else "#9ab3ff"
    image = Image.new("RGB", (1200, 630), "#151828")
    draw = ImageDraw.Draw(image)

    def label(value, x, y, size, color="#f6f3ff", bold=False, width=1030):
        face = font(size, bold)
        while face.getlength(value) > width and size > 17:
            size -= 1
            face = font(size, bold)
        if face.getlength(value) > width:
            while value and face.getlength(value + "…") > width:
                value = value[:-1]
            value += "…"
        draw.text((x, y), value, font=face, fill=color, anchor="lt")

    if design == "editorial":
        draw.rectangle((0, 0, 1200, 630), fill="#efeaff")
        draw.rectangle((0, 0, 1200, 111), fill="#332358")
        label("SHELF", 83, 43, 24, "#eee4ff", True)
        label(row["name"], 80, 170, 86, "#251b37", True)
        label(row["repo"], 84, 283, 31, "#55446d")
        label(description or "Discord library repository", 84, 359, 29, "#251b37")
        draw.line((83, 455, 1117, 455), fill="#c8b7e5", width=2)
        label(
            " · ".join(part for part in (row["lang"], release, f"{row['stars']:,} stars") if part),
            84,
            492,
            31,
            "#332358",
            True,
        )
    elif design == "mono":
        draw.rectangle((0, 0, 1200, 630), fill="#101113")
        draw.rectangle((49, 49, 1151, 581), outline="#e1e1e1", width=2)
        label("SHELF", 96, 96, 22, "#d0d0d0", True)
        label(row["name"], 92, 235, 82, "#fafafa", True)
        label(row["repo"], 97, 350, 28, "#d0d0d0")
        label(
            "  /  ".join(part for part in (row["lang"], f"{row['stars']:,} stars") if part),
            97,
            485,
            28,
            "#fafafa",
            True,
        )
    else:
        draw.rounded_rectangle(
            (26, 26, 1174, 604), radius=30, fill="#202438", outline="#373d59", width=2
        )
    if design not in {"compact", "editorial", "mono"}:
        draw.rounded_rectangle((69, 81, 77, 548), radius=4, fill=accent)
    if design not in {"editorial", "mono"}:
        label("SHELF", 109, 91, 23, "#b6bdd8", True)
    if design == "logo":
        draw.rounded_rectangle((885, 205, 1105, 425), radius=27, fill="#33395c")
        if row["repo"] == "discordjs/discord.js":
            with Image.open(STATIC / "images" / "discord-js-share.png") as logo:
                image.paste(
                    logo.convert("RGB").resize((180, 180), Image.Resampling.LANCZOS), (905, 225)
                )
        else:
            label(row["lang"] or "GitHub", 922, 292, 32, accent, True, 145)
    if design not in {"editorial", "mono"}:
        label(row["name"], 107, 197, 78, bold=True, width=740 if design == "logo" else 965)
        label(row["repo"], 111, 299, 31, "#b6bdd8", width=740 if design == "logo" else 965)
    if design == "stats":
        stats = [("GITHUB STARS", f"{row['stars']:,}"), ("LANGUAGE", row["lang"] or "Unknown")]
        if release:
            stats.append(("LATEST VERSION", release))
        for index, (heading, value) in enumerate(stats):
            start = 109 + index * 330
            draw.rounded_rectangle((start, 392, start + 305, 531), radius=16, fill="#2c3150")
            label(heading, start + 21, 414, 17, accent, True, 265)
            label(value, start + 21, 455, 42, bold=True, width=265)
    elif design in {"compact", "logo"}:
        label(
            description or "Explore this repository on Shelf.",
            111,
            380,
            26,
            width=740 if design == "logo" else 965,
        )
        metadata = "  ·  ".join(
            part for part in (row["lang"], license_name, release, f"{row['stars']:,} stars") if part
        )
        label(metadata, 111, 506, 25, accent if design == "logo" else "#b6bdd8", True)
    output = BytesIO()
    image.save(output, "PNG")
    return output.getvalue()
