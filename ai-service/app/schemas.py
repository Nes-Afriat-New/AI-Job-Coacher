from pydantic import BaseModel, Field


class ResumeFeedbackRequest(BaseModel):
    resume_text: str
    job_description: str = ""


class ResumeFeedbackResponse(BaseModel):
    typos: list[str] = Field(default_factory=list)
    suggestions: list[str] = Field(default_factory=list)
    alignment_notes: list[str] = Field(default_factory=list)
