# Interview & Resume Coacher

An AI-powered toolkit that helps job seekers polish their resume and practice
technical interviews tailored to a specific job description.

## Features

- **Resume feedback** — finds typos, grammar issues, and suggests
  improvements for clarity, impact, and alignment with a target job
  description.
- **Mock technical interview** — simulates a multi-turn technical interview
  based on the candidate's resume and the job description, powered by
  LangGraph.
- **Pluggable LLM backend** — runs on free local models via
  [Ollama](https://ollama.com/) for development, with the option to swap in
  the Claude API for higher-quality responses.

## Architecture

This is a monorepo split into independently runnable services:

| Service        | Stack                          | Responsibility                                            |
| -------------- | ------------------------------- | ---------------------------------------------------------- |
| `backend/`     | Go                               | API gateway — auth, request orchestration, talks to `ai-service` |
| `ai-service/`  | Python (FastAPI + LangGraph)     | Resume feedback & mock interview agents                   |
| `frontend/`    | React + TypeScript               | Web UI                                                    |
| `infra/`       | Docker + Kubernetes              | Local/dev deployment manifests                            |

```
┌───────────┐      ┌──────────────┐      ┌──────────────────┐
│  frontend │ ───► │   backend    │ ───► │    ai-service     │
│ React/TS  │      │  (Go API GW) │      │ FastAPI/LangGraph │
└───────────┘      └──────────────┘      └────────┬──────────┘
                                                     │
                                            ┌────────▼─────────┐
                                            │ Ollama (local) /  │
                                            │ Claude API (prod) │
                                            └───────────────────┘
```

## Status

This project is being built incrementally — brick by brick — with tests added
at every step.

### Roadmap

- [x] Repo scaffolding
- [x] Go backend skeleton + health check
- [x] AI service skeleton (FastAPI + LangGraph, Ollama-backed)
- [x] Frontend skeleton (React + TypeScript)
- [x] Resume feedback feature
  - [x] AI service endpoint (LangGraph, structured output)
  - [x] Backend gateway endpoint
  - [x] Frontend UI
- [x] Mock interview feature
  - [x] AI service endpoints (technical Q&A, personal questions & tips)
  - [x] Backend gateway endpoints
  - [x] Frontend UI
- [x] Dockerize all services
- [ ] Kubernetes manifests
- [ ] CI pipeline (GitHub Actions)

## Getting Started

The fastest way to run the whole stack locally (frontend, backend, ai-service,
and a local Ollama LLM) is via Docker Compose:

```bash
docker compose -f infra/docker/docker-compose.yml up --build
```

See [infra/docker/README.md](infra/docker/README.md) for details, including
the one-time model pull.

For running services individually during development, see each service's
README: [backend](backend/README.md), [ai-service](ai-service/README.md),
[frontend](frontend/README.md).

## License

[MIT](LICENSE)
