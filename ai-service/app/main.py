from fastapi import FastAPI

app = FastAPI(title="Job Coacher AI Service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
