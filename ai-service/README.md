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

| Method | Path               | Description                                                                |
| ------ | ------------------ | --------------------------------------------------------------------------- |
| GET    | `/health`          | Returns `{"status":"ok"}`                                                  |
| POST   | `/resume/feedback` | Returns typos, improvement suggestions, and job alignment notes for a resume |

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

## Testing

```bash
pytest
```

LLM smoke tests (require a running Ollama daemon) are skipped by default.
Enable them with:

```bash
RUN_LLM_TESTS=1 pytest
```
