import os
from dataclasses import dataclass


@dataclass(frozen=True)
class Settings:
    """Runtime configuration, sourced from environment variables.

    Defaults target a free, local Ollama setup so the project runs with
    zero API cost during development.
    """

    llm_provider: str = os.getenv("LLM_PROVIDER", "ollama")
    ollama_model: str = os.getenv("OLLAMA_MODEL", "llama3.2:3b")
    ollama_base_url: str = os.getenv("OLLAMA_BASE_URL", "http://localhost:11434")


settings = Settings()
