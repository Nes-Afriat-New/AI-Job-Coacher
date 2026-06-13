from typing import Literal

from pydantic import BaseModel, Field


class ResumeFeedbackRequest(BaseModel):
    resume_text: str
    job_description: str = ""
    force_refresh: bool = False


class ResumeFeedbackResponse(BaseModel):
    typos: list[str] = Field(default_factory=list)
    suggestions: list[str] = Field(default_factory=list)
    alignment_notes: list[str] = Field(default_factory=list)


QuestionCount = Literal[10, 20, 30]


class InterviewQuestionsRequest(BaseModel):
    resume_text: str = ""
    job_description: str = ""
    count: QuestionCount = 10
    force_refresh: bool = False


class TechnicalQuestion(BaseModel):
    question: str
    answer: str


class PersonalQuestion(BaseModel):
    question: str
    tip: str


class TechnicalQuestionsResponse(BaseModel):
    questions: list[TechnicalQuestion] = Field(default_factory=list)


class PersonalQuestionsResponse(BaseModel):
    questions: list[PersonalQuestion] = Field(default_factory=list)


class JobScrapeRequest(BaseModel):
    url: str
    force_refresh: bool = False


class JobScrapeResponse(BaseModel):
    text: str
