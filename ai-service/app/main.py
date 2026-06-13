from fastapi import FastAPI

from app.agents.interview_questions import (
    generate_personal_questions,
    generate_technical_questions,
)
from app.agents.resume_feedback import run_resume_feedback
from app.schemas import (
    InterviewQuestionsRequest,
    PersonalQuestionsResponse,
    ResumeFeedbackRequest,
    ResumeFeedbackResponse,
    TechnicalQuestionsResponse,
)

app = FastAPI(title="Job Coacher AI Service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/resume/feedback", response_model=ResumeFeedbackResponse)
def resume_feedback(payload: ResumeFeedbackRequest) -> ResumeFeedbackResponse:
    result = run_resume_feedback(payload.resume_text, payload.job_description)
    return ResumeFeedbackResponse(**result)


@app.post("/interview/technical-questions", response_model=TechnicalQuestionsResponse)
def technical_questions(payload: InterviewQuestionsRequest) -> TechnicalQuestionsResponse:
    questions = generate_technical_questions(
        payload.resume_text, payload.job_description, payload.count
    )
    return TechnicalQuestionsResponse(questions=questions)


@app.post("/interview/personal-questions", response_model=PersonalQuestionsResponse)
def personal_questions(payload: InterviewQuestionsRequest) -> PersonalQuestionsResponse:
    questions = generate_personal_questions(
        payload.resume_text, payload.job_description, payload.count
    )
    return PersonalQuestionsResponse(questions=questions)
