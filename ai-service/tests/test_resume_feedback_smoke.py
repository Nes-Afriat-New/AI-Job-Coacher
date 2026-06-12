import os

import pytest

from app.agents.resume_feedback import run_resume_feedback

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_LLM_TESTS") != "1",
    reason="requires a running local Ollama daemon; set RUN_LLM_TESTS=1 to enable",
)

RESUME = """
John Doe
Sofware Engineer with 5 years of experiance in backend development.
Worked with Go, Python and Javascript. Built REST APIs and worked on
database optomization.
"""

JOB_DESCRIPTION = """
We are looking for a backend engineer with strong Python and Go skills,
experience with REST APIs, and familiarity with Kubernetes.
"""


def test_run_resume_feedback_returns_structured_feedback() -> None:
    result = run_resume_feedback(RESUME, JOB_DESCRIPTION)

    assert set(result.keys()) == {"typos", "suggestions", "alignment_notes"}
    assert isinstance(result["typos"], list)
    assert isinstance(result["suggestions"], list)
    assert isinstance(result["alignment_notes"], list)
