# AI Service (Python / FastAPI / LangGraph)

Hosts the resume feedback and mock interview agents. Talks to an LLM through
LangChain's chat model interface — by default a local, free [Ollama](https://ollama.com/)
model, with the option to swap in the Claude API for production-quality output.

## Setup

```bash
python -m venv .venv
.venv\Scripts\activate        # Windows
pip install -r requirements.txt
copy .env.example .env
```

Make sure [Ollama](https://ollama.com/) is running locally and the model in
`.env` (default `llama3.2:3b`) has been pulled:

```bash
ollama pull llama3.2:3b
```

## Running

```bash
uvicorn app.main:app --reload --port 8000
```

## Endpoints

| Method | Path                            | Description                                                                |
| ------ | ------------------------------- | --------------------------------------------------------------------------- |
| GET    | `/health`                       | Returns `{"status":"ok"}`                                                  |
| POST   | `/resume/feedback`               | Returns typos, improvement suggestions, and job alignment notes for a resume |
| POST   | `/interview/technical-questions` | Returns generated technical interview questions with model answers          |
| POST   | `/interview/personal-questions`  | Returns generated personal/behavioral interview questions with tips         |

### `POST /resume/feedback`

Request body:

```json
{
  "resume_text": "John Doe\nSofware Engineer with 5 years of experiance...",
  "job_description": "Looking for a backend engineer with Go and Python..."
}
```

`job_description` is optional — if omitted, `alignment_notes` will be empty.

Response body:

```json
{
  "typos": ["'Sofware' should be 'Software'", "'experiance' should be 'experience'"],
  "suggestions": ["Add a summary section at the top", "Quantify your impact with metrics"],
  "alignment_notes": ["Resume does not mention Kubernetes experience"]
}
```

Under the hood this runs a small [LangGraph](https://www.langchain.com/langgraph)
graph with three parallel nodes — typo detection, improvement suggestions, and
job-description alignment — each using the configured LLM with structured
output.

### `POST /interview/technical-questions` and `POST /interview/personal-questions`

Request body:

```json
{
  "resume_text": "John Doe\nSoftware Engineer with 5 years of experience...",
  "job_description": "Looking for a backend engineer with Go and Python...",
  "count": 10
}
```

`resume_text` and `job_description` are optional (default to empty), and
`count` must be `10`, `20`, or `30` (default `10`).

`/interview/technical-questions` response body:

```json
{
  "questions": [
    {
      "question": "What is a goroutine?",
      "answer": "A lightweight thread managed by the Go runtime."
    }
  ]
}
```

`/interview/personal-questions` response body:

```json
{
  "questions": [
    {
      "question": "Tell me about a time you disagreed with a teammate.",
      "tip": "Focus on how you resolved the disagreement constructively."
    }
  ]
}
```

The number of questions returned is best-effort and depends on the LLM — it
will never exceed the requested `count`.

## Testing

```bash
pytest
```

LLM smoke tests (require a running Ollama daemon) are skipped by default.
Enable them with:

```bash
RUN_LLM_TESTS=1 pytest
```
