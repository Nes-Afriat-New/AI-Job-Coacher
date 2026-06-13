import pytest

from app.agents import job_scraper as js
from app.agents.job_scraper import JobScrapeError, scrape_job_description


class _FakePage:
    def __init__(self, text: str):
        self._text = text

    def goto(self, url: str, wait_until: str | None = None, timeout: int | None = None) -> None:
        self.url = url

    def inner_text(self, selector: str) -> str:
        return self._text


class _FakeBrowser:
    def __init__(self, text: str):
        self._text = text
        self.closed = False

    def new_page(self) -> _FakePage:
        return _FakePage(self._text)

    def close(self) -> None:
        self.closed = True


class _FakeChromium:
    def __init__(self, text: str):
        self._text = text

    def launch(self) -> _FakeBrowser:
        return _FakeBrowser(self._text)


class _FakePlaywright:
    def __init__(self, text: str):
        self.chromium = _FakeChromium(text)

    def __enter__(self) -> "_FakePlaywright":
        return self

    def __exit__(self, *args: object) -> bool:
        return False


def test_scrape_job_description_rejects_invalid_url() -> None:
    js._scrape_cache.clear()
    with pytest.raises(JobScrapeError):
        scrape_job_description("not-a-url")


def test_scrape_job_description_returns_cleaned_text(monkeypatch) -> None:
    js._scrape_cache.clear()
    monkeypatch.setattr(
        js, "sync_playwright", lambda: _FakePlaywright("  Senior  Engineer  \n\n\nApply now")
    )

    text = scrape_job_description("https://example.com/job")

    assert text == "Senior Engineer\nApply now"


def test_scrape_job_description_caches_result(monkeypatch) -> None:
    js._scrape_cache.clear()
    calls: list[int] = []

    def fake_sync_playwright() -> _FakePlaywright:
        calls.append(1)
        return _FakePlaywright("Job text")

    monkeypatch.setattr(js, "sync_playwright", fake_sync_playwright)

    scrape_job_description("https://example.com/job")
    scrape_job_description("https://example.com/job")

    assert len(calls) == 1


def test_scrape_job_description_force_refresh_bypasses_cache(monkeypatch) -> None:
    js._scrape_cache.clear()
    calls: list[int] = []

    def fake_sync_playwright() -> _FakePlaywright:
        calls.append(1)
        return _FakePlaywright("Job text")

    monkeypatch.setattr(js, "sync_playwright", fake_sync_playwright)

    scrape_job_description("https://example.com/job")
    scrape_job_description("https://example.com/job", force_refresh=True)

    assert len(calls) == 2


def test_scrape_job_description_wraps_errors(monkeypatch) -> None:
    js._scrape_cache.clear()

    class _BoomPlaywright:
        def __enter__(self) -> "_BoomPlaywright":
            raise RuntimeError("boom")

        def __exit__(self, *args: object) -> bool:
            return False

    monkeypatch.setattr(js, "sync_playwright", lambda: _BoomPlaywright())

    with pytest.raises(JobScrapeError):
        scrape_job_description("https://example.com/job")


def test_scrape_job_description_rejects_empty_page(monkeypatch) -> None:
    js._scrape_cache.clear()
    monkeypatch.setattr(js, "sync_playwright", lambda: _FakePlaywright("   \n\n  "))

    with pytest.raises(JobScrapeError):
        scrape_job_description("https://example.com/job")
