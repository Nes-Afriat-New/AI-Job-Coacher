from app.agents import interview_questions as iq
from app.schemas import PersonalQuestion, TechnicalQuestion


def test_generate_technical_questions_uses_cache(monkeypatch) -> None:
    iq._technical_cache.clear()
    calls: list[int] = []

    def fake_batch(resume_text: str, job_description: str, count: int) -> list[TechnicalQuestion]:
        calls.append(count)
        return [TechnicalQuestion(question=f"Q{len(calls)}", answer="A")]

    monkeypatch.setattr(iq, "_technical_questions_batch", fake_batch)

    first = iq.generate_technical_questions("resume", "job", 10)
    second = iq.generate_technical_questions("resume", "job", 10)

    assert first == second
    assert len(calls) == 1


def test_generate_technical_questions_force_refresh_bypasses_cache(monkeypatch) -> None:
    iq._technical_cache.clear()
    calls: list[int] = []

    def fake_batch(resume_text: str, job_description: str, count: int) -> list[TechnicalQuestion]:
        calls.append(count)
        return [TechnicalQuestion(question=f"Q{len(calls)}", answer="A")]

    monkeypatch.setattr(iq, "_technical_questions_batch", fake_batch)

    iq.generate_technical_questions("resume", "job", 10)
    iq.generate_technical_questions("resume", "job", 10, force_refresh=True)

    assert len(calls) == 2


def test_generate_technical_questions_splits_large_counts_into_batches(monkeypatch) -> None:
    iq._technical_cache.clear()
    seen_counts: list[int] = []

    def fake_batch(resume_text: str, job_description: str, count: int) -> list[TechnicalQuestion]:
        seen_counts.append(count)
        return [TechnicalQuestion(question=f"Q{i}", answer="A") for i in range(count)]

    monkeypatch.setattr(iq, "_technical_questions_batch", fake_batch)

    questions = iq.generate_technical_questions("resume", "job", 30)

    assert len(questions) == 30
    assert sorted(seen_counts) == [10, 10, 10]


def test_generate_personal_questions_uses_cache(monkeypatch) -> None:
    iq._personal_cache.clear()
    calls: list[int] = []

    def fake_batch(resume_text: str, job_description: str, count: int) -> list[PersonalQuestion]:
        calls.append(count)
        return [PersonalQuestion(question=f"Q{len(calls)}", tip="Tip")]

    monkeypatch.setattr(iq, "_personal_questions_batch", fake_batch)

    first = iq.generate_personal_questions("resume", "job", 20)
    second = iq.generate_personal_questions("resume", "job", 20)

    assert first == second
    assert len(calls) == 2  # 20 questions = 2 batches of 10


def test_generate_personal_questions_different_inputs_not_cached_together(monkeypatch) -> None:
    iq._personal_cache.clear()
    calls: list[int] = []

    def fake_batch(resume_text: str, job_description: str, count: int) -> list[PersonalQuestion]:
        calls.append(count)
        return [PersonalQuestion(question=f"Q{len(calls)}", tip="Tip")]

    monkeypatch.setattr(iq, "_personal_questions_batch", fake_batch)

    iq.generate_personal_questions("resume", "job a", 10)
    iq.generate_personal_questions("resume", "job b", 10)

    assert len(calls) == 2
