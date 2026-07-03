import json
import random
import re
import uuid
from typing import Literal

from anthropic import Anthropic, AuthenticationError as AnthropicAuthError, NotFoundError as AnthropicNotFoundError
from openai import AuthenticationError as OpenAIAuthError, NotFoundError as OpenAINotFoundError, OpenAI

from app.config import settings
from app.schemas import (
    GradeResult,
    QuestionFeedback,
    QuestionType,
    QuizQuestion,
    SubmitAttemptRequest,
)

_SENTENCE = re.compile(r"(?<=[.!?])\s+")

_openai: OpenAI | None = None
_anthropic: Anthropic | None = None


class LlmError(Exception):
    def __init__(self, message: str):
        self.message = message
        super().__init__(message)


def _provider() -> Literal["openai", "anthropic"] | None:
    return settings.resolved_provider()


def _openai_client() -> OpenAI:
    global _openai
    if _openai is None:
        _openai = OpenAI(api_key=settings.openai_key)
    return _openai


def _anthropic_client() -> Anthropic:
    global _anthropic
    if _anthropic is None:
        _anthropic = Anthropic(api_key=settings.anthropic_key)
    return _anthropic


def _trim_source(text: str) -> str:
    if len(text) <= settings.max_source_chars:
        return text
    return text[: settings.max_source_chars] + "\n\n[... truncated ...]"


def _parse_json(text: str) -> dict:
    text = text.strip()
    if text.startswith("```"):
        text = re.sub(r"^```(?:json)?\s*|\s*```$", "", text, flags=re.IGNORECASE).strip()
    return json.loads(text)


def _complete_json(system: str, user: str) -> dict:
    provider = _provider()
    try:
        if provider == "openai":
            resp = _openai_client().chat.completions.create(
                model=settings.openai_model,
                messages=[
                    {"role": "system", "content": system},
                    {"role": "user", "content": user},
                ],
                response_format={"type": "json_object"},
            )
            return _parse_json(resp.choices[0].message.content or "{}")
        if provider == "anthropic":
            resp = _anthropic_client().messages.create(
                model=settings.anthropic_model_id,
                max_tokens=4096,
                system=system,
                messages=[{"role": "user", "content": user}],
            )
            return _parse_json(resp.content[0].text)
    except OpenAIAuthError as e:
        raise LlmError("Invalid OpenAI API key. Update OPENAI_API_KEY in backend/.env.") from e
    except OpenAINotFoundError as e:
        raise LlmError(
            f"OpenAI model not found: {settings.openai_model}. Check OPENAI_MODEL in backend/.env."
        ) from e
    except AnthropicAuthError as e:
        raise LlmError("Invalid Anthropic API key. Update ANTHROPIC_API_KEY in backend/.env.") from e
    except AnthropicNotFoundError as e:
        raise LlmError(
            f"Anthropic model not found: {settings.anthropic_model_id}. "
            "Try ANTHROPIC_MODEL=claude-sonnet-4-6 in backend/.env."
        ) from e
    except json.JSONDecodeError as e:
        raise LlmError("AI returned invalid JSON. Try again.") from e
    raise RuntimeError("no LLM provider configured")


def _pick_count(mode: str, exact: int | None, min_c: int | None, max_c: int | None) -> int:
    if mode == "exact":
        return exact or 5
    lo, hi = min_c or 3, max_c or 8
    if lo > hi:
        lo, hi = hi, lo
    return random.randint(lo, hi)


def generate_questions(
    source_text: str,
    question_types: list[QuestionType],
    count_mode: str,
    exact: int | None,
    min_count: int | None,
    max_count: int | None,
    scope_title: str,
) -> list[QuizQuestion]:
    count = _pick_count(count_mode, exact, min_count, max_count)
    if _provider():
        return _llm_generate(source_text, question_types, count, scope_title)
    return _fallback_generate(source_text, question_types, count)


def _llm_generate(
    source_text: str,
    question_types: list[QuestionType],
    count: int,
    scope_title: str,
) -> list[QuizQuestion]:
    type_names = ", ".join(t.value for t in question_types)
    prompt = f"""Create a quiz from the source material below.
Scope: {scope_title}
Question types to use (rotate through them): {type_names}
Number of questions: {count}

Return JSON:
{{
  "questions": [
    {{
      "type": "open_ended|true_false|multiple_choice",
      "prompt": "question text",
      "options": ["A","B","C","D"] or null,
      "correct_answer": "string or boolean"
    }}
  ]
}}

Rules:
- Ground every question in the source material only.
- multiple_choice must have exactly 4 options and correct_answer must match one option.
- true_false correct_answer must be true or false.
- open_ended correct_answer is a model answer for grading.

SOURCE:
{_trim_source(source_text)}"""

    raw = _complete_json(
        "You write educational quizzes. Output valid JSON only.",
        prompt,
    )
    out: list[QuizQuestion] = []
    for q in raw.get("questions", [])[:count]:
        qtype = QuestionType(q["type"])
        out.append(
            QuizQuestion(
                id=f"q-{uuid.uuid4().hex[:8]}",
                type=qtype,
                prompt=q["prompt"],
                options=q.get("options"),
                correct_answer=q.get("correct_answer"),
            )
        )
    if out:
        return out
    return _fallback_generate(source_text, question_types, count)


def _fallback_generate(
    source_text: str,
    question_types: list[QuestionType],
    count: int,
) -> list[QuizQuestion]:
    sentences = [s.strip() for s in _SENTENCE.split(source_text) if len(s.strip()) > 40]
    if not sentences:
        sentences = [source_text[:200]]
    questions: list[QuizQuestion] = []
    for i in range(count):
        qtype = question_types[i % len(question_types)]
        snippet = sentences[i % len(sentences)][:180]
        qid = f"q-{uuid.uuid4().hex[:8]}"
        if qtype == QuestionType.TRUE_FALSE:
            questions.append(
                QuizQuestion(
                    id=qid,
                    type=qtype,
                    prompt=f"True or false: The following reflects the material — “{snippet}”",
                    correct_answer=True,
                )
            )
        elif qtype == QuestionType.MULTIPLE_CHOICE:
            questions.append(
                QuizQuestion(
                    id=qid,
                    type=qtype,
                    prompt=f"Which option best relates to this excerpt?\n“{snippet}”",
                    options=[
                        "It introduces a key idea from the text",
                        "It contradicts the main argument",
                        "It is unrelated filler",
                        "It only defines a glossary term",
                    ],
                    correct_answer="It introduces a key idea from the text",
                )
            )
        else:
            questions.append(
                QuizQuestion(
                    id=qid,
                    type=qtype,
                    prompt=f"Explain the significance of: “{snippet}”",
                    correct_answer="A clear explanation grounded in the source passage.",
                )
            )
    return questions


def grade_submission(
    questions: list[QuizQuestion],
    attempt: SubmitAttemptRequest,
    source_text: str,
) -> GradeResult:
    if _provider():
        return _llm_grade(questions, attempt, source_text)
    return _fallback_grade(questions, attempt)


def _llm_grade(
    questions: list[QuizQuestion],
    attempt: SubmitAttemptRequest,
    source_text: str,
) -> GradeResult:
    by_id = {q.id: q for q in questions}
    payload = []
    for a in attempt.answers:
        q = by_id.get(a.question_id)
        if not q:
            continue
        payload.append(
            {
                "question_id": a.question_id,
                "type": q.type.value,
                "prompt": q.prompt,
                "correct_answer": q.correct_answer,
                "student_answer": a.answer,
            }
        )

    prompt = f"""Grade this quiz attempt. Return JSON:
{{
  "summary": "overall comment",
  "feedback": [
    {{
      "question_id": "...",
      "score": 0.0,
      "max_score": 1.0,
      "comment": "...",
      "highlights": ["strength or improvement"]
    }}
  ]
}}

Use the source material for open-ended grading. Be constructive.

SOURCE (excerpt):
{_trim_source(source_text)}

ATTEMPT:
{json.dumps(payload, ensure_ascii=False)}"""

    raw = _complete_json(
        "You grade quizzes fairly. Output valid JSON only.",
        prompt,
    )
    feedback = [QuestionFeedback.model_validate(f) for f in raw.get("feedback", [])]
    total = sum(f.score for f in feedback)
    max_total = sum(f.max_score for f in feedback) or float(len(feedback))
    return GradeResult(
        attempt_id="",
        total_score=total,
        max_score=max_total,
        summary=raw.get("summary", "Grading complete."),
        feedback=feedback,
    )


def _fallback_grade(
    questions: list[QuizQuestion],
    attempt: SubmitAttemptRequest,
) -> GradeResult:
    by_id = {q.id: q for q in questions}
    feedback: list[QuestionFeedback] = []
    for a in attempt.answers:
        q = by_id.get(a.question_id)
        if not q:
            continue
        score = 0.0
        highlights: list[str] = []
        if q.type == QuestionType.OPEN_ENDED:
            ans = str(a.answer).strip()
            if len(ans) > 20:
                score = 0.7
                highlights.append("Provided a substantive written response")
            elif ans:
                score = 0.3
                highlights.append("Answer is brief — expand with details from the text")
            comment = "Open-ended responses are scored lightly without an API key."
        else:
            correct = q.correct_answer == a.answer
            score = 1.0 if correct else 0.0
            comment = "Correct." if correct else f"Expected: {q.correct_answer}"
            if correct:
                highlights.append("Matched the expected answer")
        feedback.append(
            QuestionFeedback(
                question_id=a.question_id,
                score=score,
                max_score=1.0,
                comment=comment,
                highlights=highlights,
            )
        )
    total = sum(f.score for f in feedback)
    return GradeResult(
        attempt_id="",
        total_score=total,
        max_score=float(len(feedback)),
        summary="Graded locally. Set OPENAI_API_KEY or ANTHROPIC_API_KEY for AI grading.",
        feedback=feedback,
    )
