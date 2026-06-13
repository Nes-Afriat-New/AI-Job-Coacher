from app.agents.resume_feedback import _filter_typos, _normalize_items


def test_normalize_items_passes_through_clean_items() -> None:
    items = ["Add a summary section", "Quantify your impact with metrics"]
    assert _normalize_items(items) == items


def test_normalize_items_splits_multiline_markdown_blob() -> None:
    blob = (
        "**Summary:**\n"
        "Add a professional summary at the top.\n"
        "- Quantify your impact with metrics.\n"
        "1. Use consistent bullet formatting."
    )

    assert _normalize_items([blob]) == [
        "Summary:",
        "Add a professional summary at the top.",
        "Quantify your impact with metrics.",
        "Use consistent bullet formatting.",
    ]


def test_normalize_items_drops_blank_lines() -> None:
    blob = "First point.\n\n\nSecond point."
    assert _normalize_items([blob]) == ["First point.", "Second point."]


def test_normalize_items_handles_empty_list() -> None:
    assert _normalize_items([]) == []


def test_filter_typos_drops_echoed_resume_lines() -> None:
    resume_text = "PROFESSIONAL SUMMARY.\nJane Doe\njane.doe@gmail.com."
    typos = [
        "PROFESSIONAL SUMMARY.",
        "jane.doe@gmail.com.",
        "'Sofware' should be 'Software'",
    ]

    assert _filter_typos(typos, resume_text) == [
        "'Sofware' should be 'Software'"
    ]


def test_filter_typos_drops_punctuation_only_items() -> None:
    resume_text = "PROFESSIONAL SUMMARY.\n• Built APIs."
    typos = [".", "•", "◦", "'Sofware' should be 'Software'"]

    assert _filter_typos(typos, resume_text) == [
        "'Sofware' should be 'Software'"
    ]


def test_filter_typos_drops_echoed_bullet_without_marker() -> None:
    resume_text = "WORK EXPERIENCE.\n• Mentored junior engineers on code quality."
    typos = ["Mentored junior engineers on code quality", "experiance"]

    assert _filter_typos(typos, resume_text) == ["experiance"]


def test_filter_typos_keeps_genuine_findings() -> None:
    resume_text = "John Doe\nSofware Engineer with 5 years experiance."
    typos = [
        "'Sofware' should be 'Software'",
        "'experiance' should be 'experience'",
    ]

    assert _filter_typos(typos, resume_text) == typos
