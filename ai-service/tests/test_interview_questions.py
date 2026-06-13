from fastapi.testclient import TestClient

from app.main import app
from app.schemas import PersonalQuestion, TechnicalQuestion

client = TestClient(app)


def test_technical_questions_returns_structured_response(monkeypatch) -> None:
    def fake_generate_technical_questions(
        resume_text: str, job_description: str, count: int, force_refresh: bool = False
    ) -> list[TechnicalQuestion]:
        assert resume_text == "John Doe, Software Engineer"
        assert job_description == "Looking for a Python developer"
        assert count == 10
        return [
            TechnicalQuestion(
                question="What is a Python decorator?",
                answer="A function that wraps another function to extend its behavior.",
            )
        ]

    monkeypatch.setattr(
        "app.main.generate_technical_questions", fake_generate_technical_questions
    )

    response = client.post(
        "/interview/technical-questions",
        json={
            "resume_text": "John Doe, Software Engineer",
            "job_description": "Looking for a Python developer",
            "count": 10,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["questions"] == [
        {
            "question": "What is a Python decorator?",
            "answer": "A function that wraps another function to extend its behavior.",
        }
    ]


def test_technical_questions_defaults_count(monkeypatch) -> None:
    def fake_generate_technical_questions(
        resume_text: str, job_description: str, count: int, force_refresh: bool = False
    ) -> list[TechnicalQuestion]:
        assert count == 10
        return []

    monkeypatch.setattr(
        "app.main.generate_technical_questions", fake_generate_technical_questions
    )

    response = client.post(
        "/interview/technical-questions",
        json={"job_description": "Looking for a Python developer"},
    )

    assert response.status_code == 200
    assert response.json() == {"questions": []}


def test_technical_questions_rejects_invalid_count() -> None:
    response = client.post(
        "/interview/technical-questions",
        json={"job_description": "Looking for a Python developer", "count": 15},
    )

    assert response.status_code == 422


def test_personal_questions_returns_structured_response(monkeypatch) -> None:
    def fake_generate_personal_questions(
        resume_text: str, job_description: str, count: int, force_refresh: bool = False
    ) -> list[PersonalQuestion]:
        assert resume_text == "John Doe"
        assert job_description == "Looking for a backend engineer"
        assert count == 20
        return [
            PersonalQuestion(
                question="Tell me about a time you disagreed with a teammate.",
                tip="Focus on how you resolved the disagreement constructively.",
            )
        ]

    monkeypatch.setattr(
        "app.main.generate_personal_questions", fake_generate_personal_questions
    )

    response = client.post(
        "/interview/personal-questions",
        json={
            "resume_text": "John Doe",
            "job_description": "Looking for a backend engineer",
            "count": 20,
        },
    )

    assert response.status_code == 200
    data = response.json()
    assert data["questions"] == [
        {
            "question": "Tell me about a time you disagreed with a teammate.",
            "tip": "Focus on how you resolved the disagreement constructively.",
        }
    ]
