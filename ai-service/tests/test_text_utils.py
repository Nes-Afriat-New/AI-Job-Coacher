from app.agents.text_utils import clean_text


def test_clean_text_passes_through_plain_text() -> None:
    assert clean_text("What is a Python decorator?") == "What is a Python decorator?"


def test_clean_text_strips_markdown_and_joins_lines() -> None:
    blob = "**Answer:**\n- A decorator wraps a function.\n- It extends its behavior."
    assert clean_text(blob) == "Answer: A decorator wraps a function. It extends its behavior."


def test_clean_text_drops_blank_lines() -> None:
    assert clean_text("First line.\n\n\nSecond line.") == "First line. Second line."


def test_clean_text_handles_empty_string() -> None:
    assert clean_text("") == ""
