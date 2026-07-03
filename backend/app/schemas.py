from enum import Enum
from typing import Literal

from pydantic import BaseModel, Field


class QuestionType(str, Enum):
    OPEN_ENDED = "open_ended"
    TRUE_FALSE = "true_false"
    MULTIPLE_CHOICE = "multiple_choice"


class QuestionCount(BaseModel):
    mode: Literal["exact", "range"] = "exact"
    count: int | None = Field(default=None, ge=1, le=100)
    min_count: int | None = Field(default=None, ge=1, le=100)
    max_count: int | None = Field(default=None, ge=1, le=100)


class GenerateQuizRequest(BaseModel):
    document_id: str
    chapter_id: str | None = None  # None = whole document
    question_types: list[QuestionType] = Field(min_length=1)
    question_count: QuestionCount


class Chapter(BaseModel):
    id: str
    title: str
    order: int


class DocumentMeta(BaseModel):
    id: str
    filename: str
    chapters: list[Chapter]


class QuizQuestion(BaseModel):
    id: str
    type: QuestionType
    prompt: str
    options: list[str] | None = None
    correct_answer: str | bool | None = None


class Quiz(BaseModel):
    id: str
    document_id: str
    chapter_id: str | None
    title: str
    questions: list[QuizQuestion]


class QuizPublic(BaseModel):
    id: str
    document_id: str
    chapter_id: str | None
    title: str
    questions: list["QuizQuestionPublic"]


class QuizQuestionPublic(BaseModel):
    id: str
    type: QuestionType
    prompt: str
    options: list[str] | None = None


def quiz_for_participant(quiz: Quiz) -> QuizPublic:
    return QuizPublic(
        id=quiz.id,
        document_id=quiz.document_id,
        chapter_id=quiz.chapter_id,
        title=quiz.title,
        questions=[
            QuizQuestionPublic(
                id=q.id,
                type=q.type,
                prompt=q.prompt,
                options=q.options,
            )
            for q in quiz.questions
        ],
    )


QuizPublic.model_rebuild()


class AttemptAnswer(BaseModel):
    question_id: str
    answer: str | bool


class SubmitAttemptRequest(BaseModel):
    answers: list[AttemptAnswer]


class QuestionFeedback(BaseModel):
    question_id: str
    score: float
    max_score: float
    comment: str
    highlights: list[str] = Field(default_factory=list)


class GradeResult(BaseModel):
    attempt_id: str
    total_score: float
    max_score: float
    summary: str
    feedback: list[QuestionFeedback]
