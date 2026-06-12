from app.agents.resume_feedback import _normalize_items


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
