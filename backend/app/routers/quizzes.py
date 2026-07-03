import uuid

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from app import store
from app.schemas import (
    GenerateQuizRequest,
    GradeResult,
    Quiz,
    QuizPublic,
    SubmitAttemptRequest,
    quiz_for_participant,
)
from app.services import llm
from app.services.llm import LlmError
from app.services.pdf_export import build_answers_pdf, build_quiz_pdf, safe_filename

router = APIRouter(prefix="/quizzes", tags=["quizzes"])

_attempts: dict[str, tuple[str, SubmitAttemptRequest]] = {}


def _scope_title(parsed, chapter_id: str | None) -> str:
    if chapter_id is None:
        return "Whole document"
    for ch in parsed.chapters:
        if ch.id == chapter_id:
            return ch.title
    raise HTTPException(status_code=400, detail="Unknown chapter")


@router.post("/generate", response_model=QuizPublic)
def generate_quiz(req: GenerateQuizRequest) -> QuizPublic:
    parsed = store.load_parsed(req.document_id)
    if not parsed:
        raise HTTPException(status_code=404, detail="Document not found")

    try:
        source = parsed.chapter_text(req.chapter_id)
    except KeyError as e:
        raise HTTPException(status_code=400, detail="Unknown chapter") from e

    scope = _scope_title(parsed, req.chapter_id)
    qc = req.question_count
    try:
        questions = llm.generate_questions(
            source,
            req.question_types,
            qc.mode,
            qc.count,
            qc.min_count,
            qc.max_count,
            scope,
        )
    except LlmError as e:
        raise HTTPException(status_code=502, detail=e.message) from e
    quiz = Quiz(
        id=str(uuid.uuid4()),
        document_id=req.document_id,
        chapter_id=req.chapter_id,
        title=f"Quiz: {scope} ({len(questions)} questions)",
        questions=questions,
    )
    store.save_quiz(quiz)
    return quiz_for_participant(quiz)


@router.get("", response_model=list[QuizPublic])
def list_quizzes() -> list[QuizPublic]:
    return [quiz_for_participant(q) for q in store.list_quizzes()]


@router.get("/{quiz_id}/export/quiz")
def export_quiz_pdf(quiz_id: str) -> Response:
    quiz = store.get_quiz(quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    name = safe_filename(quiz.title)
    return Response(
        content=build_quiz_pdf(quiz),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{name}-quiz.pdf"'},
    )


@router.get("/{quiz_id}/export/answers")
def export_answers_pdf(quiz_id: str) -> Response:
    quiz = store.get_quiz(quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    name = safe_filename(quiz.title)
    return Response(
        content=build_answers_pdf(quiz),
        media_type="application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{name}-answers.pdf"'},
    )


@router.get("/{quiz_id}", response_model=QuizPublic)
def get_quiz(quiz_id: str) -> QuizPublic:
    quiz = store.get_quiz(quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")
    return quiz_for_participant(quiz)


@router.post("/{quiz_id}/attempts")
def submit_attempt(quiz_id: str, body: SubmitAttemptRequest) -> dict[str, str]:
    if not store.get_quiz(quiz_id):
        raise HTTPException(status_code=404, detail="Quiz not found")
    attempt_id = str(uuid.uuid4())
    _attempts[attempt_id] = (quiz_id, body)
    return {"attempt_id": attempt_id}


@router.post("/attempts/{attempt_id}/grade", response_model=GradeResult)
def grade_attempt(attempt_id: str) -> GradeResult:
    entry = _attempts.get(attempt_id)
    if not entry:
        raise HTTPException(status_code=404, detail="Attempt not found")
    quiz_id, attempt = entry
    quiz = store.get_quiz(quiz_id)
    if not quiz:
        raise HTTPException(status_code=404, detail="Quiz not found")

    parsed = store.load_parsed(quiz.document_id)
    source = parsed.chapter_text(quiz.chapter_id) if parsed else ""

    try:
        result = llm.grade_submission(quiz.questions, attempt, source)
    except LlmError as e:
        raise HTTPException(status_code=502, detail=e.message) from e
    result.attempt_id = attempt_id
    return result
