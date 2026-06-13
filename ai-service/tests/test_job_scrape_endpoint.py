from fastapi.testclient import TestClient

from app.agents.job_scraper import JobScrapeError
from app.main import app

client = TestClient(app)


def test_scrape_job_description_returns_text(monkeypatch) -> None:
    def fake_scrape(url: str, force_refresh: bool = False) -> str:
        assert url == "https://example.com/job"
        assert force_refresh is False
        return "Senior Engineer ..."

    monkeypatch.setattr("app.main.scrape_job_description", fake_scrape)

    response = client.post("/scrape/job-description", json={"url": "https://example.com/job"})

    assert response.status_code == 200
    assert response.json() == {"text": "Senior Engineer ..."}


def test_scrape_job_description_passes_force_refresh(monkeypatch) -> None:
    def fake_scrape(url: str, force_refresh: bool = False) -> str:
        assert force_refresh is True
        return "Senior Engineer ..."

    monkeypatch.setattr("app.main.scrape_job_description", fake_scrape)

    response = client.post(
        "/scrape/job-description",
        json={"url": "https://example.com/job", "force_refresh": True},
    )

    assert response.status_code == 200


def test_scrape_job_description_returns_422_on_error(monkeypatch) -> None:
    def fake_scrape(url: str, force_refresh: bool = False) -> str:
        raise JobScrapeError("boom")

    monkeypatch.setattr("app.main.scrape_job_description", fake_scrape)

    response = client.post("/scrape/job-description", json={"url": "https://example.com/job"})

    assert response.status_code == 422
