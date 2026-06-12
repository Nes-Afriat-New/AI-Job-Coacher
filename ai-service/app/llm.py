from langchain_ollama import ChatOllama

from app.config import settings


def get_llm() -> ChatOllama:
    """Return the chat model used by the agents.

    Currently backed by a local Ollama model so the project can run
    entirely free of cost during development.
    """
    return ChatOllama(model=settings.ollama_model, base_url=settings.ollama_base_url)
