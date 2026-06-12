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
- [ ] Resume feedback feature
- [ ] Mock interview feature
- [ ] Dockerize all services
- [ ] Kubernetes manifests
- [ ] CI pipeline (GitHub Actions)

## Getting Started

Setup instructions will be added here as each service comes online.

## License

[MIT](LICENSE)
