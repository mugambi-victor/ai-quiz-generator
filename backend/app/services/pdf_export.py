import re
from io import BytesIO

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer

from app.schemas import QuestionType, Quiz

TYPE_LABELS = {
    QuestionType.OPEN_ENDED: "Open ended",
    QuestionType.TRUE_FALSE: "True / False",
    QuestionType.MULTIPLE_CHOICE: "Multiple choice",
}


def safe_filename(title: str) -> str:
    s = re.sub(r"[^\w\s-]", "", title, flags=re.UNICODE)
    s = re.sub(r"[-\s]+", "-", s.strip())[:60]
    return s or "quiz"


def _esc(text: str) -> str:
    return (
        text.replace("&", "&amp;")
        .replace("<", "&lt;")
        .replace(">", "&gt;")
        .replace("\n", "<br/>")
    )


def _format_answer(value: str | bool | None) -> str:
    if value is None:
        return "—"
    if isinstance(value, bool):
        return "True" if value else "False"
    return str(value)


def _doc_template(buf: BytesIO) -> SimpleDocTemplate:
    return SimpleDocTemplate(
        buf,
        pagesize=letter,
        rightMargin=0.75 * inch,
        leftMargin=0.75 * inch,
        topMargin=0.75 * inch,
        bottomMargin=0.75 * inch,
        title="QuizForge Export",
    )


def build_quiz_pdf(quiz: Quiz) -> bytes:
    buf = BytesIO()
    styles = getSampleStyleSheet()
    title_style = styles["Title"]
    body = styles["BodyText"]
    q_heading = ParagraphStyle(
        "QuestionHeading",
        parent=styles["Heading2"],
        fontSize=12,
        spaceBefore=14,
        spaceAfter=6,
    )
    hint = ParagraphStyle("Hint", parent=body, fontSize=9, textColor=colors.grey)

    story: list = [
        Paragraph(_esc(quiz.title), title_style),
        Paragraph("Complete each question below. Answer key is in a separate PDF.", hint),
        Spacer(1, 0.25 * inch),
    ]

    for i, q in enumerate(quiz.questions, 1):
        story.append(
            Paragraph(
                f"Question {i} <font size=8 color='#64748b'>({TYPE_LABELS[q.type]})</font>",
                q_heading,
            )
        )
        story.append(Paragraph(_esc(q.prompt), body))
        if q.type == QuestionType.MULTIPLE_CHOICE and q.options:
            for j, opt in enumerate(q.options):
                story.append(Paragraph(f"{chr(65 + j)}. {_esc(opt)}", body))
        elif q.type == QuestionType.TRUE_FALSE:
            story.append(Paragraph("○&nbsp; True &nbsp;&nbsp;&nbsp;&nbsp; ○&nbsp; False", body))
        else:
            story.append(Spacer(1, 0.15 * inch))
            for _ in range(4):
                story.append(Paragraph("_" * 72, body))
                story.append(Spacer(1, 0.08 * inch))
        story.append(Spacer(1, 0.1 * inch))

    _doc_template(buf).build(story)
    return buf.getvalue()


def build_answers_pdf(quiz: Quiz) -> bytes:
    buf = BytesIO()
    styles = getSampleStyleSheet()
    title_style = styles["Title"]
    body = styles["BodyText"]
    q_heading = ParagraphStyle(
        "AnswerHeading",
        parent=styles["Heading2"],
        fontSize=12,
        spaceBefore=12,
        spaceAfter=4,
    )
    answer_style = ParagraphStyle(
        "Answer",
        parent=body,
        fontName="Helvetica-Bold",
        textColor=colors.HexColor("#4f46e5"),
        spaceAfter=8,
    )

    story: list = [
        Paragraph(_esc(quiz.title) + " — Answer Key", title_style),
        Paragraph("For instructor or self-check use only. Do not distribute with the quiz.", body),
        Spacer(1, 0.2 * inch),
    ]

    for i, q in enumerate(quiz.questions, 1):
        story.append(Paragraph(f"Question {i}", q_heading))
        story.append(Paragraph(_esc(q.prompt), body))
        story.append(
            Paragraph(f"Answer: {_esc(_format_answer(q.correct_answer))}", answer_style)
        )
        if q.type == QuestionType.MULTIPLE_CHOICE and q.options:
            story.append(Paragraph("<b>Options:</b>", body))
            for j, opt in enumerate(q.options):
                story.append(Paragraph(f"{chr(65 + j)}. {_esc(opt)}", body))

    _doc_template(buf).build(story)
    return buf.getvalue()


if __name__ == "__main__":
    from app.schemas import QuizQuestion

    sample = Quiz(
        id="x",
        document_id="d",
        chapter_id=None,
        title="Sample Quiz",
        questions=[
            QuizQuestion(
                id="1",
                type=QuestionType.MULTIPLE_CHOICE,
                prompt="What is 2+2?",
                options=["3", "4", "5", "6"],
                correct_answer="4",
            )
        ],
    )
    assert len(build_quiz_pdf(sample)) > 500
    assert len(build_answers_pdf(sample)) > 500
    print("pdf export self-check ok")
