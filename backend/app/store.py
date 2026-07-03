import json
from pathlib import Path

from app.schemas import DocumentMeta, Quiz
from app.services.parser import ParsedDocument

UPLOAD_DIR = Path(__file__).resolve().parents[2] / "uploads"
QUIZZES_FILE = UPLOAD_DIR / "quizzes.json"

UPLOAD_DIR.mkdir(exist_ok=True)

_documents: dict[str, DocumentMeta] = {}
_parsed: dict[str, ParsedDocument] = {}
_quizzes: dict[str, Quiz] = {}


def doc_dir(doc_id: str) -> Path:
    return UPLOAD_DIR / doc_id


def save_parsed(doc_id: str, parsed: ParsedDocument) -> None:
    d = doc_dir(doc_id)
    d.mkdir(exist_ok=True)
    parsed.save(d / "parsed.json")
    _parsed[doc_id] = parsed


def load_parsed(doc_id: str) -> ParsedDocument | None:
    if doc_id in _parsed:
        return _parsed[doc_id]
    path = doc_dir(doc_id) / "parsed.json"
    if not path.exists():
        return None
    parsed = ParsedDocument.load(path)
    _parsed[doc_id] = parsed
    return parsed


def set_document_meta(doc_id: str, meta: DocumentMeta) -> None:
    _documents[doc_id] = meta


def get_document_meta(doc_id: str) -> DocumentMeta | None:
    return _documents.get(doc_id)


def save_quiz(quiz: Quiz) -> None:
    _quizzes[quiz.id] = quiz
    QUIZZES_FILE.write_text(
        json.dumps({qid: q.model_dump() for qid, q in _quizzes.items()}),
        encoding="utf-8",
    )


def load_quizzes() -> None:
    if not QUIZZES_FILE.exists():
        return
    data = json.loads(QUIZZES_FILE.read_text(encoding="utf-8"))
    for qid, raw in data.items():
        _quizzes[qid] = Quiz.model_validate(raw)


def list_quizzes() -> list[Quiz]:
    return list(_quizzes.values())


def get_quiz(quiz_id: str) -> Quiz | None:
    return _quizzes.get(quiz_id)


load_quizzes()
