"""A tiny in-memory TTL cache used to avoid repeating slow LLM/scrape calls."""

import hashlib
import json
import threading
import time
from typing import Callable, TypeVar

T = TypeVar("T")


class TTLCache:
    """Thread-safe cache that expires entries after a fixed time-to-live."""

    def __init__(self, ttl_seconds: float):
        self._ttl = ttl_seconds
        self._store: dict[str, tuple[float, object]] = {}
        self._lock = threading.Lock()

    def get_or_set(self, key: str, compute: Callable[[], T]) -> T:
        now = time.monotonic()
        with self._lock:
            cached = self._store.get(key)
            if cached is not None and cached[0] > now:
                return cached[1]  # type: ignore[return-value]

        value = compute()
        with self._lock:
            self._store[key] = (now + self._ttl, value)
        return value

    def invalidate(self, key: str) -> None:
        with self._lock:
            self._store.pop(key, None)

    def clear(self) -> None:
        with self._lock:
            self._store.clear()


def make_key(*parts: object) -> str:
    """Build a stable cache key from arbitrary JSON-serializable parts."""
    raw = json.dumps(parts, sort_keys=True, default=str)
    return hashlib.sha256(raw.encode("utf-8")).hexdigest()
