"""What a description means, for words the catalog doesn't use: "keep trolls out" is about moderation.

Jev (typesafe.ai) answers typed questions about the sentence, and only gets that sentence. What it is sure of is
added to the ranking in intent_search.py. The key comes from SHELF_TYPESAFE_API_KEY or from Admin → AI search, which
keeps it in a private file next to the database. Without one, or when it is slow, down or unsure, the
ranking works from the words alone.
"""

from __future__ import annotations

import asyncio
import logging
import os
import re
import tempfile
import time
from collections import OrderedDict

import msgspec

from shelf import config
from shelf.catalog.search import normalize
from shelf.db.database import CATALOG
from shelf.refresh.http import HTTPError, HTTPStatusError, transport

log = logging.getLogger(__name__)

URL = "https://api.typesafe.ai/v1/systemone"
MODEL = "jev-1.16.0"
# Nobody waits for this: the results are there already, and are sorted again when the answer comes.
TIMEOUT = 4.0
SURE = 0.7
SURE_LANGUAGE = 0.7
# After a failure, how long it is left alone.
PAUSE = 60.0
# Something that asks this much isn't a person.
PER_DAY = 5000
KEEP = 2000
MOST_TOPICS = 4

# What each is called, the question about the sentence, and the words it adds to the ranking.
TOPICS: dict[str, tuple[str, str, str]] = {
    "moderation": ("Moderation", "Does the person want help keeping their community safe from people who misbehave?",
                   "moderation moderator automod spam raid"),
    "music": ("Music and audio", "Does the person want to play music?", "music audio voice lavalink player opus playback"),
    "voice": ("Voice", "Does the person want their bot to join voice channels?", "voice audio opus recording"),
    "commands": ("Commands", "Does the person want users to give their bot commands?",
                 "slash commands command handler framework interactions"),
    "components": ("Buttons and menus", "Does the person want messages that users can click on?",
                   "components buttons menus modals interactions"),
    "embeds": ("Embeds", "Does the person want messages that look richer than plain text?", "embeds embed pagination components"),
    "games": ("Games and economy", "Does the person want their community to play a game?", "game economy leveling games"),
    "dashboard": ("Dashboard and sign-in", "Does the person want a website that belongs to their bot?", "dashboard oauth oauth2 web login"),
    "storage": ("Databases", "Does the person want their bot to remember data?", "database sqlite redis cache"),
    "scale": ("Large bots", "Does the person expect their bot to be in thousands of servers?", "sharding shard cluster scale"),
    "webhooks": ("Webhooks", "Does the person want to post messages through a webhook?", "webhook webhooks"),
    "serverless": ("Serverless", "Does the person want to run their bot without a server that is always on?", "serverless cloudflare workers interactions http"),
    "small": ("Lightweight", "Does the person want something lightweight?", "lightweight minimal small fast"),
    "easy": ("Easy to start with", "Is the person new to making bots?", "simple easy beginner beginners template examples"),
    "plugins": ("Plugins", "Does the person want to split their bot into modules?", "plugin plugins modular extension"),
    "typed": ("Types", "Does the person care about static types?", "typed types typescript"),
    "testing": ("Testing", "Does the person want to write tests for their bot?", "testing test mock"),
    "translation": ("Translations", "Does the person want their bot to speak several human languages?", "i18n localization"),
}
LANGUAGES = {
    "Python": "", "TypeScript": "", "JavaScript": "Also Node.js without TypeScript", "Go": "Also Golang", "Java": "", "C#": "Also .NET",
    "Rust": "", "C++": "", "Kotlin": "", "Lua": "", "PHP": "", "Elixir": "", "C": "", "Swift": "", "Ruby": "", "Dart": "", "Haskell": "",
}
# The answers only decide which words are added. How sure they have to be is in SURE and SURE_LANGUAGE.
QUESTIONS: dict[str, dict[str, object]] = {
    "names_language": {"type": "noul", "instructions": "Does `description` name a programming language or a runtime such as Node.js or .NET?"},
    "language": {
        "type": "choice",
        "instructions": "Which programming language does the person who wrote `description` want to use?",
        "criteria": {name: note or None for name, note in LANGUAGES.items()},
    },
    **{key: {"type": "noul", "instructions": f"`description` says what someone looks for in a library for Discord bots. {question}"}
       for key, (_, question, _) in TOPICS.items()},
}


class Answer(msgspec.Struct):
    type: str
    noul: float = 0.0
    choice: str = ""
    probabilities: dict[str, float] = {}


class Reply(msgspec.Struct):
    answers: dict[str, Answer]


class Understanding(msgspec.Struct, frozen=True):
    """`labels` are for people, `words` and `languages` for the ranking."""

    labels: tuple[str, ...] = ()
    words: tuple[str, ...] = ()
    languages: tuple[str, ...] = ()


NOTHING = Understanding()
_known: OrderedDict[str, Understanding] = OrderedDict()
_asking: dict[str, asyncio.Future[Understanding]] = {}
_paused_until = 0.0
_day = (0, 0)
# When it last failed and how, for the owner.
last_failure: tuple[str, str] | None = None

KEY_FILE = CATALOG.with_name("typesafe.key")
KEY_SHAPE = re.compile(r"[\x21-\x7e]{12,500}")
_saved_key: str | None = None


def key_from_environment() -> bool:
    return bool(config.get("TYPESAFE_API_KEY").strip())


def _key() -> str:
    global _saved_key
    if _saved_key is None:
        try:
            _saved_key = KEY_FILE.read_text().strip()
        except OSError:
            _saved_key = ""
    return config.get("TYPESAFE_API_KEY").strip() or _saved_key


def save_key(key: str) -> None:
    """Only this user can read the file. An empty key removes it."""
    global _saved_key, _paused_until, last_failure
    if key:
        handle, name = tempfile.mkstemp(dir=KEY_FILE.parent)
        with os.fdopen(handle, "w") as file:
            file.write(key)
        os.replace(name, KEY_FILE)
    else:
        KEY_FILE.unlink(missing_ok=True)
    _saved_key, _paused_until, last_failure = key, 0.0, None
    _known.clear()


def available() -> bool:
    return bool(_key())


def asked_today() -> int:
    return _day[1] if _day[0] == int(time.time() // 86400) else 0


def read(answers: dict[str, Answer]) -> Understanding:
    """Keeps only what it is sure about."""
    labels, words, languages = [], [], ()
    language, named = answers.get("language"), answers.get("names_language")
    # A choice always picks one, also when none is named.
    if language and named and named.noul >= SURE and language.choice in LANGUAGES \
            and language.probabilities.get(language.choice, 0) >= SURE_LANGUAGE:
        labels.append(language.choice)
        words.append(language.choice.casefold())
        # A library written in TypeScript works in JavaScript.
        languages = ("JavaScript", "TypeScript") if language.choice == "JavaScript" else (language.choice,)
    sure = sorted((key for key in TOPICS if key in answers and answers[key].noul >= SURE), key=lambda key: -answers[key].noul)
    for key in sure[:MOST_TOPICS]:
        labels.append(TOPICS[key][0])
        words.extend(TOPICS[key][2].split())
    return Understanding(tuple(labels), tuple(dict.fromkeys(words)), languages)


def _may_ask() -> bool:
    global _day
    today = int(time.time() // 86400)
    day, asked = _day if _day[0] == today else (today, 0)
    if time.monotonic() < _paused_until or asked >= PER_DAY:
        return False
    _day = (day, asked + 1)
    return True


async def ask(text: str, key: str = "") -> dict[str, Answer]:
    """Jev's answers about one description. Raises HTTPError when there are none."""
    response = await transport().send(
        "POST", URL, timeout=TIMEOUT if not key else 6, redirects=False, limit=65536,
        headers={"Authorization": "Bearer " + (key or _key()), "Content-Type": "application/json"},
        content=msgspec.json.encode({"model": MODEL, "state": {"description": text[:300]}, "questions": QUESTIONS}),
    )
    if response.status != 200:
        raise HTTPStatusError(response.status, URL)
    try:
        return msgspec.json.decode(response.body, type=Reply).answers
    except msgspec.DecodeError as error:
        raise HTTPError("an answer Shelf can't read") from error


def known(text: str) -> Understanding | None:
    """What was understood earlier, without asking. None when Jev can be asked."""
    key = normalize(text)
    if not available() or len(key.split()) < 2:
        return NOTHING
    if key in _known:
        _known.move_to_end(key)
    return _known.get(key)


async def understand(text: str) -> Understanding:
    """Never raises, answers a repeated description from memory, and asks once for one that is asked twice at a time."""
    if (found := known(text)) is not None:
        return found
    key = normalize(text)
    if key not in _asking:
        _asking[key] = asyncio.ensure_future(_ask_and_keep(key, text))
        _asking[key].add_done_callback(lambda _: _asking.pop(key, None))
    return await asyncio.shield(_asking[key])


async def _ask_and_keep(key: str, text: str) -> Understanding:
    global _paused_until, last_failure
    if not _may_ask():
        return NOTHING
    try:
        found = read(await ask(text))
    except HTTPError as error:
        # Never the description: it is what someone typed.
        log.warning("Jev did not answer, so descriptions are ranked by their words for a minute: %s", error)
        _paused_until = time.monotonic() + PAUSE
        last_failure = (time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()), str(error))
        return NOTHING
    _known[key] = found
    if len(_known) > KEEP:
        _known.popitem(last=False)
    return found
