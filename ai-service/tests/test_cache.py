import time

from app.cache import TTLCache, make_key


def test_get_or_set_caches_value() -> None:
    cache = TTLCache(ttl_seconds=60)
    calls: list[int] = []

    def compute() -> str:
        calls.append(1)
        return "value"

    assert cache.get_or_set("key", compute) == "value"
    assert cache.get_or_set("key", compute) == "value"
    assert len(calls) == 1


def test_get_or_set_recomputes_after_expiry() -> None:
    cache = TTLCache(ttl_seconds=0.01)
    calls: list[int] = []

    def compute() -> int:
        calls.append(1)
        return len(calls)

    assert cache.get_or_set("key", compute) == 1
    time.sleep(0.02)
    assert cache.get_or_set("key", compute) == 2


def test_invalidate_removes_entry() -> None:
    cache = TTLCache(ttl_seconds=60)
    calls: list[int] = []

    def compute() -> str:
        calls.append(1)
        return "value"

    cache.get_or_set("key", compute)
    cache.invalidate("key")
    cache.get_or_set("key", compute)
    assert len(calls) == 2


def test_clear_removes_all_entries() -> None:
    cache = TTLCache(ttl_seconds=60)
    calls: list[int] = []

    def compute() -> str:
        calls.append(1)
        return "value"

    cache.get_or_set("a", compute)
    cache.get_or_set("b", compute)
    cache.clear()
    cache.get_or_set("a", compute)
    assert len(calls) == 3


def test_make_key_is_stable_and_order_independent() -> None:
    assert make_key("a", 1, {"x": 1, "y": 2}) == make_key("a", 1, {"y": 2, "x": 1})
    assert make_key("a", 1) != make_key("a", 2)
