# Docker Compose (local dev)

Brings up the full stack: frontend, backend, ai-service, and a local Ollama
instance for free LLM inference.

## Usage

```bash
docker compose -f infra/docker/docker-compose.yml up --build
```

On first run, pull the model into the `ollama` container (only needed once —
it's cached in the `ollama_data` volume):

```bash
docker compose -f infra/docker/docker-compose.yml exec ollama ollama pull llama3.2:3b
```

## Services

| Service      | URL                     |
| ------------ | ----------------------- |
| frontend     | http://localhost:3000   |
| backend      | http://localhost:8080   |
| ai-service   | http://localhost:8000   |
| ollama       | http://localhost:11434  |
