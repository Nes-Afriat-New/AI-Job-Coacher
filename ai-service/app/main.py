from fastapi import FastAPI, HTTPException

from app.agents.interview_questions import (
    generate_personal_questions,
    generate_technical_questions,
)
from app.agents.job_scraper import JobScrapeError, scrape_job_description
from app.agents.resume_feedback import run_resume_feedback
from app.schemas import (
    InterviewQuestionsRequest,
    JobScrapeRequest,
    JobScrapeResponse,
    PersonalQuestionsResponse,
    ResumeFeedbackRequest,
    ResumeFeedbackResponse,
    TechnicalQuestionsResponse,
)

app = FastAPI(title="AI Job Coacher Service")


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/resume/feedback", response_model=ResumeFeedbackResponse)
def resume_feedback(payload: ResumeFeedbackRequest) -> ResumeFeedbackResponse:
    result = run_resume_feedback(
        payload.resume_text, payload.job_description, payload.force_refresh
    )
    return ResumeFeedbackResponse(**result)


@app.post("/interview/technical-questions", response_model=TechnicalQuestionsResponse)
def technical_questions(payload: InterviewQuestionsRequest) -> TechnicalQuestionsResponse:
    questions = generate_technical_questions(
        payload.resume_text,
        payload.job_description,
        payload.count,
        payload.force_refresh,
    )
    return TechnicalQuestionsResponse(questions=questions)


@app.post("/interview/personal-questions", response_model=PersonalQuestionsResponse)
def personal_questions(payload: InterviewQuestionsRequest) -> PersonalQuestionsResponse:
    questions = generate_personal_questions(
        payload.resume_text,
        payload.job_description,
        payload.count,
        payload.force_refresh,
    )
    return PersonalQuestionsResponse(questions=questions)


@app.post("/scrape/job-description", response_model=JobScrapeResponse)
def job_description_scrape(payload: JobScrapeRequest) -> JobScrapeResponse:
    try:
        text = scrape_job_description(payload.url, payload.force_refresh)
    except JobScrapeError as exc:
        raise HTTPException(status_code=422, detail=str(exc)) from exc
    return JobScrapeResponse(text=text)
