"""Keep Python's cycle collector away from the large, long-lived catalog data.

Rebuilding Shelf's rows allocates a few hundred thousand dicts and lists without creating
reference cycles. Letting the collector run during that work makes the rebuild ~40 % slower, and
afterwards every full collection walks the whole catalog again (~140 ms, on whichever request
triggers it). So the collector is paused while rows are built, and the result is frozen: moved to
the permanent generation that collections skip. Replaced catalogs are still freed by reference
counting. Only cyclic garbage that happens to exist at the moment of freezing is kept back;
`release()` hands everything back to the collector and runs once a day from the stars pass.
"""

from __future__ import annotations

import gc
import threading
from collections.abc import Iterator
from contextlib import contextmanager

_lock = threading.Lock()
_depth = 0


@contextmanager
def building() -> Iterator[None]:
    """Pause collection for an allocation-heavy build, then freeze what it made."""
    global _depth
    with _lock:
        _depth += 1
        if _depth == 1:
            gc.disable()
    try:
        yield
    finally:
        with _lock:
            _depth -= 1
            if _depth == 0:
                gc.enable()
                gc.freeze()


def release() -> None:
    """Return frozen objects to the collector, so stray cyclic garbage can be reclaimed."""
    gc.unfreeze()
