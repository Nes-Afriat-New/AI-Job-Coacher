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

| Method | Path      | Description           |
| ------ | --------- | --------------------- |
| GET    | `/health` | Returns `{"status":"ok"}` |

## Testing

```bash
pytest
```

LLM smoke tests (require a running Ollama daemon) are skipped by default.
Enable them with:

```bash
RUN_LLM_TESTS=1 pytest
```
