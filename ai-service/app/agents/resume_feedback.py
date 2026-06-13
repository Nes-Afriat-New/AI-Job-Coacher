import re
from typing import TypedDict

from langchain_core.prompts import ChatPromptTemplate
from langgraph.graph import END, START, StateGraph
from pydantic import BaseModel, Field

from app.cache import TTLCache, make_key
from app.llm import get_llm

_CACHE_TTL_SECONDS = 30 * 60
_feedback_cache = TTLCache(_CACHE_TTL_SECONDS)

_MARKDOWN_HEADER_RE = re.compile(r"^#+\s*")
_MARKDOWN_BULLET_RE = re.compile(r"^(?:[-*•]|\d+[.)])\s+")
_MARKDOWN_BOLD_RE = re.compile(r"\*\*(.*?)\*\*")
_LEADING_BULLET_RE = re.compile(r"^(?:[-*•◦]|\d+[.)])\s*")
_TRAILING_PUNCTUATION_RE = re.compile(r"[.\s•◦]+$")


def _normalize_items(items: list[str]) -> list[str]:
    """Flatten multi-line / markdown-heavy items into separate plain-text points.

    Small local models sometimes ignore the "one short item per entry"
    instruction and instead cram an entire markdown-formatted answer into a
    single list item. This splits such blobs back into individual points and
    strips common markdown decoration (headers, bullets, bold).
    """
    normalized: list[str] = []
    for item in items:
        for line in item.splitlines():
            line = line.strip()
            if not line:
                continue
            line = _MARKDOWN_HEADER_RE.sub("", line)
            line = _MARKDOWN_BULLET_RE.sub("", line)
            line = _MARKDOWN_BOLD_RE.sub(r"\1", line)
            line = line.strip()
            if line:
                normalized.append(line)
    return normalized


def _line_key(text: str) -> str:
    text = _LEADING_BULLET_RE.sub("", text.strip())
    return _TRAILING_PUNCTUATION_RE.sub("", text).strip().lower()


def _filter_typos(typos: list[str], resume_text: str) -> list[str]:
    """Drop typo "findings" that are really just punctuation nitpicks.

    Small local models sometimes flag every heading or bullet point that
    ends (or doesn't end) with a period as a "typo", either by describing
    it ("period after X should be omitted") or by echoing the resume line
    itself. Neither is a concrete spelling/grammar issue, so drop items
    that reduce to a line already present in the resume once trailing
    punctuation is stripped, or that are punctuation-only.
    """
    resume_lines = {_line_key(line) for line in resume_text.splitlines()}
    resume_lines.discard("")

    filtered: list[str] = []
    for item in typos:
        key = _line_key(item)
        if not key or key in resume_lines:
            continue
        filtered.append(item)
    return filtered


class ResumeFeedbackState(TypedDict):
    resume_text: str
    job_description: str
    typos: list[str]
    suggestions: list[str]
    alignment_notes: list[str]


class _TypoFindings(BaseModel):
    typos: list[str] = Field(
        default_factory=list,
        description=(
            "At most 5 concrete spelling, grammar, or word-choice issues "
            "found in the resume - misspelled words, wrong word usage, or "
            "incorrect grammar. Do not include punctuation or formatting "
            "style notes (e.g. trailing periods after headings, bullets, "
            "or list items), and do not list the same type of issue more "
            "than once. Each item is a single short sentence in plain "
            "text, with no markdown formatting."
        ),
    )


class _Suggestions(BaseModel):
    suggestions: list[str] = Field(
        default_factory=list,
        description=(
            "2-5 concrete suggestions to improve the resume's clarity, "
            "impact, or structure, ordered by importance. Each suggestion "
            "must address a distinct issue, with no overlap or repetition "
            "between items. Each item is a single short sentence in plain "
            "text, with no markdown formatting, headers, or nested bullet "
            "points."
        ),
    )


class _AlignmentNotes(BaseModel):
    alignment_notes: list[str] = Field(
        default_factory=list,
        description=(
            "At most 5 notes on how well the resume aligns with the job "
            "description and the most important gaps to address, ordered "
            "by importance. Each note must address a distinct point, with "
            "no overlap or repetition between items. Each item is a single "
            "short sentence in plain text, with no markdown formatting."
        ),
    )


def _find_typos(state: ResumeFeedbackState) -> dict:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a meticulous resume proofreader. List concrete spelling, "
                "grammar, and word-choice issues found in the resume - misspelled "
                "words, wrong word usage, and incorrect grammar. Do not comment on "
                "punctuation or formatting style choices, such as trailing periods "
                "(or their absence) after headings, bullet points, or short list "
                "items - these are formatting preferences, not errors, and must "
                "never be reported. If the same type of issue occurs in multiple "
                "places, report it once instead of listing every occurrence. "
                "Return at most 5 of the most important issues, each as its own "
                "short item in plain text, with no markdown formatting. If there "
                "are none, return an empty list.",
            ),
            ("human", "Resume:\n{resume_text}"),
        ]
    )
    llm = get_llm().with_structured_output(_TypoFindings)
    result = (prompt | llm).invoke({"resume_text": state["resume_text"]})
    typos = _filter_typos(_normalize_items(result.typos), state["resume_text"])
    return {"typos": typos}


def _suggest_improvements(state: ResumeFeedbackState) -> dict:
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are an expert resume coach. Suggest 2-5 concrete "
                "improvements to the resume's clarity, impact, and structure, "
                "ordered by importance. Each suggestion must address a distinct "
                "issue - do not repeat or rephrase the same point in multiple "
                "items. Return each suggestion as its own short item (one or two "
                "sentences) in plain text, with no markdown formatting, "
                "headers, or nested bullet points.",
            ),
            ("human", "Resume:\n{resume_text}"),
        ]
    )
    llm = get_llm().with_structured_output(_Suggestions)
    result = (prompt | llm).invoke({"resume_text": state["resume_text"]})
    return {"suggestions": _normalize_items(result.suggestions)}


def _check_alignment(state: ResumeFeedbackState) -> dict:
    if not state["job_description"].strip():
        return {"alignment_notes": []}

    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a technical recruiter. Compare the resume against the job "
                "description and note how well they align, and what's missing. "
                "Return at most 5 notes, ordered by importance, each addressing a "
                "distinct point with no overlap or repetition between items. "
                "Return each note as its own short item in plain text, with no "
                "markdown formatting.",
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
    return {"alignment_notes": _normalize_items(result.alignment_notes)}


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


def run_resume_feedback(
    resume_text: str, job_description: str = "", force_refresh: bool = False
) -> dict:
    key = make_key("resume_feedback", resume_text, job_description)
    if force_refresh:
        _feedback_cache.invalidate(key)

    return _feedback_cache.get_or_set(
        key, lambda: _run_resume_feedback_uncached(resume_text, job_description)
    )


def _run_resume_feedback_uncached(resume_text: str, job_description: str) -> dict:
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
