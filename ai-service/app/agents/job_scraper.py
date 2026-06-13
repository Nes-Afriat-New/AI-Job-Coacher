import re
from urllib.parse import urlparse

from playwright.sync_api import sync_playwright

from app.cache import TTLCache, make_key

_CACHE_TTL_SECONDS = 30 * 60
_MAX_CHARS = 8000
_PAGE_TIMEOUT_MS = 30_000

_scrape_cache = TTLCache(_CACHE_TTL_SECONDS)

_INLINE_WHITESPACE_RE = re.compile(r"[ \t]+")
_BLANK_LINES_RE = re.compile(r"\n{3,}")


class JobScrapeError(Exception):
    """Raised when a job posting URL cannot be fetched or read."""


def scrape_job_description(url: str, force_refresh: bool = False) -> str:
    """Fetch a job posting page and return its visible text, cached by URL."""
    parsed = urlparse(url)
    if parsed.scheme not in ("http", "https") or not parsed.netloc:
        raise JobScrapeError(f"Invalid URL: {url!r}")

    key = make_key("job-scrape", url)
    if force_refresh:
        _scrape_cache.invalidate(key)

    return _scrape_cache.get_or_set(key, lambda: _scrape(url))


def _scrape(url: str) -> str:
    try:
        with sync_playwright() as playwright:
            browser = playwright.chromium.launch()
            try:
                page = browser.new_page()
                page.goto(url, wait_until="domcontentloaded", timeout=_PAGE_TIMEOUT_MS)
                text = page.inner_text("body")
            finally:
                browser.close()
    except Exception as exc:
        raise JobScrapeError(f"Failed to load {url!r}: {exc}") from exc

    cleaned = _clean_scraped_text(text)
    if not cleaned:
        raise JobScrapeError(f"No readable text found at {url!r}")
    return cleaned


def _clean_scraped_text(text: str) -> str:
    lines = [_INLINE_WHITESPACE_RE.sub(" ", line).strip() for line in text.splitlines()]
    cleaned = "\n".join(line for line in lines if line)
    cleaned = _BLANK_LINES_RE.sub("\n\n", cleaned)
    return cleaned[:_MAX_CHARS]
