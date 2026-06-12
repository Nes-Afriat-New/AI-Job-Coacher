import os

import pytest

from app.llm import get_llm

pytestmark = pytest.mark.skipif(
    os.getenv("RUN_LLM_TESTS") != "1",
    reason="requires a running local Ollama daemon; set RUN_LLM_TESTS=1 to enable",
)


def test_llm_responds() -> None:
    llm = get_llm()
    response = llm.invoke("Reply with the single word: pong")
    assert response.content.strip() != ""
