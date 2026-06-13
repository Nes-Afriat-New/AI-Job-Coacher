import os

import pytest

from app.agents.interview_questions import (
    generate_personal_questions,
    generate_technical_questions,
)

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_LLM_TESTS") != "1",
    reason="requires a running local Ollama daemon; set RUN_LLM_TESTS=1 to enable",
)

RESUME = """
John Doe
Software Engineer with 5 years of experience in backend development.
Worked with Go, Python and JavaScript. Built REST APIs and worked on
database optimization.
"""

JOB_DESCRIPTION = """
We are looking for a backend engineer with strong Python and Go skills,
experience with REST APIs, and familiarity with Kubernetes.
"""


def test_generate_technical_questions_returns_questions_with_answers() -> None:
    questions = generate_technical_questions(RESUME, JOB_DESCRIPTION, 10)

    assert isinstance(questions, list)
    assert len(questions) <= 10
    for question in questions:
        assert question.question
        assert question.answer


def test_generate_personal_questions_returns_questions_with_tips() -> None:
    questions = generate_personal_questions(RESUME, JOB_DESCRIPTION, 10)

    assert isinstance(questions, list)
    assert len(questions) <= 10
    for question in questions:
        assert question.question
        assert question.tip
