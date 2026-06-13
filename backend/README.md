# Backend (Go)

API gateway for the Interview & Resume Coacher. Handles incoming requests
from the frontend and orchestrates calls to the `ai-service`.

## Running

```bash
go run ./cmd/server
```

The server listens on `:8080`. By default it talks to the ai-service at
`http://localhost:8000`; override with the `AI_SERVICE_URL` environment
variable.

## Endpoints

| Method | Path                              | Description                                                     |
| ------ | --------------------------------- | ------------------------------------------------------------------ |
| GET    | `/health`                          | Returns `{"status":"ok"}`                                       |
| POST   | `/resume/feedback`                 | Proxies to ai-service; returns resume feedback as JSON          |
| POST   | `/interview/technical-questions`   | Proxies to ai-service; returns generated technical Q&A as JSON  |
| POST   | `/interview/personal-questions`    | Proxies to ai-service; returns generated personal questions and tips as JSON |

`/interview/*` endpoints require a non-empty `job_description` and a `count`
of `10`, `20`, or `30`.

## Testing

```bash
go test ./...
```
