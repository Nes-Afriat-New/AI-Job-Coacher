from app.agents import resume_feedback as rf


def test_run_resume_feedback_uses_cache(monkeypatch) -> None:
    rf._feedback_cache.clear()
    calls: list[int] = []

    def fake_uncached(resume_text: str, job_description: str) -> dict:
        calls.append(1)
        return {"typos": [], "suggestions": [], "alignment_notes": []}

    monkeypatch.setattr(rf, "_run_resume_feedback_uncached", fake_uncached)

    rf.run_resume_feedback("resume", "job")
    rf.run_resume_feedback("resume", "job")

    assert len(calls) == 1


def test_run_resume_feedback_force_refresh_bypasses_cache(monkeypatch) -> None:
    rf._feedback_cache.clear()
    calls: list[int] = []

    def fake_uncached(resume_text: str, job_description: str) -> dict:
        calls.append(1)
        return {"typos": [], "suggestions": [], "alignment_notes": []}

    monkeypatch.setattr(rf, "_run_resume_feedback_uncached", fake_uncached)

    rf.run_resume_feedback("resume", "job")
    rf.run_resume_feedback("resume", "job", force_refresh=True)

    assert len(calls) == 2


def test_run_resume_feedback_different_inputs_not_shared(monkeypatch) -> None:
    rf._feedback_cache.clear()
    calls: list[int] = []

    def fake_uncached(resume_text: str, job_description: str) -> dict:
        calls.append(1)
        return {"typos": [], "suggestions": [], "alignment_notes": []}

    monkeypatch.setattr(rf, "_run_resume_feedback_uncached", fake_uncached)

    rf.run_resume_feedback("resume a", "job")
    rf.run_resume_feedback("resume b", "job")

    assert len(calls) == 2
