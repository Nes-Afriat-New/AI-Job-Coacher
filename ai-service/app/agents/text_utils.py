import re

_MARKDOWN_HEADER_RE = re.compile(r"^#+\s*")
_MARKDOWN_BULLET_RE = re.compile(r"^(?:[-*•]|\d+[.)])\s+")
_MARKDOWN_BOLD_RE = re.compile(r"\*\*(.*?)\*\*")


def clean_text(text: str) -> str:
    """Strip common markdown decoration and collapse to a single line of plain text.

    Small local models sometimes wrap plain-text fields in markdown (headers,
    bullets, bold). This strips that decoration line by line and joins the
    remaining lines into a single block of text.
    """
    lines: list[str] = []
    for line in text.splitlines():
        line = line.strip()
        if not line:
            continue
        line = _MARKDOWN_HEADER_RE.sub("", line)
        line = _MARKDOWN_BULLET_RE.sub("", line)
        line = _MARKDOWN_BOLD_RE.sub(r"\1", line)
        line = line.strip()
        if line:
            lines.append(line)
    return " ".join(lines)
