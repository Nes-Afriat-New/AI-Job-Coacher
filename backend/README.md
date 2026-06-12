# Backend (Go)

API gateway for the Interview & Resume Coacher. Handles incoming requests
from the frontend and orchestrates calls to the `ai-service`.

## Running

```bash
go run ./cmd/server
```

The server listens on `:8080`.

## Endpoints

| Method | Path      | Description           |
| ------ | --------- | --------------------- |
| GET    | `/health` | Returns `{"status":"ok"}` |

## Testing

```bash
go test ./...
```
