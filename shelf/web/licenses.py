"""What the common licenses let someone do, in a sentence. Not legal advice, and the page says so."""

PERMISSIVE = "You can use, change and sell it, also in closed-source projects, if you keep the license text with it."
NAMED = {
    "MIT": PERMISSIVE,
    "ISC": PERMISSIVE,
    "BSD-2-Clause": PERMISSIVE,
    "BSD-3-Clause": PERMISSIVE + " You can’t use the authors’ names to promote your version.",
    "Apache-2.0": PERMISSIVE + " You must say what you changed, and it covers the contributors’ patents.",
    "MPL-2.0": "You can use it in any project. If you change its own files and share the result, those files stay open under the same license.",
    "LGPL": "You can use it in any project. If you change the library itself and share the result, those changes stay open under the same license.",
    "GPL": "You can use and change it. If you share a program that includes it, that program has to be open source under the same license.",
    "AGPL": "Like the GPL, and it also counts when people use your changed version over a network, as they do with a bot.",
    "Unlicense": "The author gave up their rights to it: do what you want, without conditions.",
    "CC0-1.0": "The author gave up their rights to it: do what you want, without conditions.",
    "0BSD": "You can use, change and sell it without conditions.",
    "WTFPL": "You can do what you want with it.",
}


def meaning(license_id: str) -> str:
    """Empty for a license Shelf has no sentence for. "GPL-3.0" and "GPL-3.0-or-later" are both the GPL."""
    return NAMED.get(license_id) or NAMED.get(license_id.split("-", 1)[0], "")
