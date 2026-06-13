from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_resume_feedback_returns_structured_response(monkeypatch) -> None:
    def fake_run_resume_feedback(
        resume_text: str, job_description: str = "", force_refresh: bool = False
    ) -> dict:
        assert resume_text == "John Doe, Sofware Engineer"
        assert job_description == "Looking for a Python developer"
        return {
            "typos": ["'Sofware' should be 'Software'"],
            "suggestions": ["Add a summary section at the top"],
            "alignment_notes": ["Resume does not mention Python experience"],
        }

    monkeypatch.setattr(
        "app.main.run_resume_feedback", fake_run_resume_feedback
    )

    response = client.post(
        "/resume/feedback",
        json={
            "resume_text": "John Doe, Sofware Engineer",
            "job_description": "Looking for a Python developer",
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["typos"] == ["'Sofware' should be 'Software'"]
    assert data["suggestions"] == ["Add a summary section at the top"]
    assert data["alignment_notes"] == [
        "Resume does not mention Python experience"
    ]


def test_resume_feedback_defaults_job_description(monkeypatch) -> None:
    def fake_run_resume_feedback(
        resume_text: str, job_description: str = "", force_refresh: bool = False
    ) -> dict:
        assert job_description == ""
        return {"typos": [], "suggestions": [], "alignment_notes": []}

    monkeypatch.setattr(
        "app.main.run_resume_feedback", fake_run_resume_feedback
    )

    response = client.post(
        "/resume/feedback", json={"resume_text": "John Doe"}
    )

    assert response.status_code == 200
    assert response.json() == {
        "typos": [],
        "suggestions": [],
        "alignment_notes": [],
    }
