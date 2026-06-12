# Frontend (React + TypeScript)

Web UI for the Interview & Resume Coacher. Built with [Vite](https://vite.dev/).

## Setup

```bash
npm install
```

## Running

```bash
npm run dev
```

Requests to `/api/*` are proxied to the Go backend at `http://localhost:8080`
(see `vite.config.ts`), matching the Nginx setup used in production. Make
sure the backend (and ai-service) are running for the resume feedback form to
work — see the root [README](../README.md#getting-started).

## Testing

```bash
npm run test
```

## Build

```bash
npm run build
```
