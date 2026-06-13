from langchain_core.prompts import ChatPromptTemplate
from pydantic import BaseModel, Field

from app.agents.text_utils import clean_text
from app.llm import get_llm
from app.schemas import PersonalQuestion, QuestionCount, TechnicalQuestion


class _TechnicalQuestion(BaseModel):
    question: str = Field(
        description="A single technical interview question, in plain text "
        "with no markdown formatting."
    )
    answer: str = Field(
        description="A concise model answer to the question, in plain text "
        "with no markdown formatting."
    )


class _TechnicalQuestions(BaseModel):
    questions: list[_TechnicalQuestion] = Field(default_factory=list)


class _PersonalQuestion(BaseModel):
    question: str = Field(
        description="A single personal or behavioral interview question, in "
        "plain text with no markdown formatting."
    )
    tip: str = Field(
        description="A short tip for answering the question well, in plain "
        "text with no markdown formatting."
    )


class _PersonalQuestions(BaseModel):
    questions: list[_PersonalQuestion] = Field(default_factory=list)


def generate_technical_questions(
    resume_text: str, job_description: str, count: QuestionCount
) -> list[TechnicalQuestion]:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an experienced technical interviewer. Generate "
                "exactly {count} technical interview questions tailored to "
                "the job description and the candidate's resume, covering a "
                "range of relevant topics. For each question, give a concise "
                "model answer. Return each question and answer in plain "
                "text, with no markdown formatting.",
            ),
            (
                "human",
                "Resume:\n{resume_text}\n\nJob description:\n{job_description}",
            ),
        ]
    )
    llm = get_llm().with_structured_output(_TechnicalQuestions)
    result = (prompt | llm).invoke(
        {
            "count": count,
            "resume_text": resume_text or "(not provided)",
            "job_description": job_description,
        }
    )

    questions = [
        TechnicalQuestion(
            question=clean_text(item.question), answer=clean_text(item.answer)
        )
        for item in result.questions
        if clean_text(item.question)
    ]
    return questions[:count]


def generate_personal_questions(
    resume_text: str, job_description: str, count: QuestionCount
) -> list[PersonalQuestion]:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an experienced interview coach. Generate exactly "
                "{count} personal or behavioral interview questions tailored "
                "to the job description and the candidate's resume. For each "
                "question, give a short tip on how to answer it well. Return "
                "each question and tip in plain text, with no markdown "
                "formatting.",
            ),
            (
                "human",
                "Resume:\n{resume_text}\n\nJob description:\n{job_description}",
            ),
        ]
    )
    llm = get_llm().with_structured_output(_PersonalQuestions)
    result = (prompt | llm).invoke(
        {
            "count": count,
            "resume_text": resume_text or "(not provided)",
            "job_description": job_description,
        }
    )

    questions = [
        PersonalQuestion(question=clean_text(item.question), tip=clean_text(item.tip))
        for item in result.questions
        if clean_text(item.question)
    ]
    return questions[:count]
