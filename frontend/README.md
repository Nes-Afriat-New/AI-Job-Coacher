# Frontend (React + TypeScript)

Web UI for AI Job Coacher. Built with [Vite](https://vite.dev/).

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

### Resume file upload

The resume feedback form lets users upload a resume file instead of pasting
text. The file's text is extracted client-side and fills the "Resume" field
automatically. Supported formats: `.txt`, `.md`, `.pdf`, `.docx`. PDF and
Word parsing (`pdfjs-dist` and `mammoth`) are loaded on demand via a dynamic
import, so they don't add to the main bundle unless a file is uploaded.

### Mock interview

The "Mock interview" tab generates practice questions from a resume and job
description. The resume can be pasted directly or uploaded as a file (`.txt`,
`.md`, `.pdf`, `.docx`), using the same client-side extraction as the resume
feedback form. The job description can be pasted directly, or filled in
automatically by pasting a job posting URL and clicking "Fetch job
description" — the backend uses Playwright to scrape the page text. Below
that, it has two independent sections — Technical questions (with model
answers) and Personal questions (with answering tips) — each with its own
question-count selector (10/20/30) and a Generate/Regenerate button.

### Loading state, stop, and caching

Every action that calls the backend (resume feedback, question generation,
job description fetching) shows an indeterminate progress bar while it's in
flight and a "Stop" button to cancel it — cancelling aborts the underlying
`fetch` request and the proxied request to the backend/ai-service.

The ai-service caches identical requests (same resume, job description, and
count) for 30 minutes so repeat "Generate" clicks and re-fetching the same
job posting URL return instantly. Clicking "Regenerate" or "Get feedback
again" bypasses the cache to produce fresh results. Generating 20 or 30
questions is also split into parallel batches of 10 to reduce latency.

## Testing

```bash
npm run test
```

## Build

```bash
npm run build
```
