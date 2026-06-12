from fastapi import FastAPI

from app.agents.resume_feedback import run_resume_feedback
from app.schemas import ResumeFeedbackRequest, ResumeFeedbackResponse

app = FastAPI(title="Job Coacher AI Service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/resume/feedback", response_model=ResumeFeedbackResponse)
def resume_feedback(payload: ResumeFeedbackRequest) -> ResumeFeedbackResponse:
    result = run_resume_feedback(payload.resume_text, payload.job_description)
    return ResumeFeedbackResponse(**result)
