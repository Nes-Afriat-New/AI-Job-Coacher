from typing import TypedDict

from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from app.llm import get_llm


class ResumeFeedbackState(TypedDict):
    resume_text: str
    job_description: str
    typos: list[str]
    suggestions: list[str]
    alignment_notes: list[str]


class _TypoFindings(BaseModel):
    typos: list[str] = Field(
        default_factory=list,
        description="Concrete spelling, grammar, or punctuation issues found in the resume.",
    )


class _Suggestions(BaseModel):
    suggestions: list[str] = Field(
        default_factory=list,
        description="Concrete suggestions to improve the resume's clarity, impact, or structure.",
    )


class _AlignmentNotes(BaseModel):
    alignment_notes: list[str] = Field(
        default_factory=list,
        description="Notes on how well the resume aligns with the job description and gaps to address.",
    )


def _find_typos(state: ResumeFeedbackState) -> dict:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a meticulous resume proofreader. List concrete spelling, "
                "grammar, and punctuation issues found in the resume. If there are "
                "none, return an empty list.",
            ),
            ("human", "Resume:\n{resume_text}"),
        ]
    )
    llm = get_llm().with_structured_output(_TypoFindings)
    result = (prompt | llm).invoke({"resume_text": state["resume_text"]})
    return {"typos": result.typos}


def _suggest_improvements(state: ResumeFeedbackState) -> dict:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an expert resume coach. Suggest concrete improvements to "
                "the resume's clarity, impact, and structure.",
            ),
            ("human", "Resume:\n{resume_text}"),
        ]
    )
    llm = get_llm().with_structured_output(_Suggestions)
    result = (prompt | llm).invoke({"resume_text": state["resume_text"]})
    return {"suggestions": result.suggestions}


def _check_alignment(state: ResumeFeedbackState) -> dict:
    if not state["job_description"].strip():
        return {"alignment_notes": []}

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a technical recruiter. Compare the resume against the job "
                "description and note how well they align, and what's missing.",
            ),
            (
                "human",
                "Resume:\n{resume_text}\n\nJob description:\n{job_description}",
            ),
        ]
    )
    llm = get_llm().with_structured_output(_AlignmentNotes)
    result = (prompt | llm).invoke(
        {
            "resume_text": state["resume_text"],
            "job_description": state["job_description"],
        }
    )
    return {"alignment_notes": result.alignment_notes}


def build_graph():
    graph = StateGraph(ResumeFeedbackState)
    graph.add_node("find_typos", _find_typos)
    graph.add_node("suggest_improvements", _suggest_improvements)
    graph.add_node("check_alignment", _check_alignment)

    graph.add_edge(START, "find_typos")
    graph.add_edge(START, "suggest_improvements")
    graph.add_edge(START, "check_alignment")
    graph.add_edge("find_typos", END)
    graph.add_edge("suggest_improvements", END)
    graph.add_edge("check_alignment", END)

    return graph.compile()


_graph = None


def get_resume_feedback_graph():
    global _graph
    if _graph is None:
        _graph = build_graph()
    return _graph


def run_resume_feedback(resume_text: str, job_description: str = "") -> dict:
    graph = get_resume_feedback_graph()
    result = graph.invoke(
        {
            "resume_text": resume_text,
            "job_description": job_description,
            "typos": [],
            "suggestions": [],
            "alignment_notes": [],
        }
    )
    return {
        "typos": result["typos"],
        "suggestions": result["suggestions"],
        "alignment_notes": result["alignment_notes"],
    }
