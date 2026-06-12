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

| Method | Path               | Description                                              |
| ------ | ------------------ | --------------------------------------------------------- |
| GET    | `/health`          | Returns `{"status":"ok"}`                                |
| POST   | `/resume/feedback` | Proxies to ai-service; returns resume feedback as JSON   |

## Testing

```bash
go test ./...
```
