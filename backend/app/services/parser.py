import json
import re
import uuid
from dataclasses import dataclass
from pathlib import Path

from app.schemas import Chapter

CHAPTER_LINE = re.compile(
    r"^(?:"
    r"(?:chapter|section|part)\s+[\dIVXLCivxlc]+[.:\-\s]+.*"
    r"|#{1,2}\s+(?:chapter|section|part)\b.*"
    r"|\d+\.\s+[A-Z].{3,}"
    r")$",
    re.IGNORECASE,
)


@dataclass
class ParsedChapter:
    id: str
    title: str
    order: int
    text: str

    def to_chapter(self) -> Chapter:
        return Chapter(id=self.id, title=self.title, order=self.order)


@dataclass
class ParsedDocument:
    filename: str
    full_text: str
    chapters: list[ParsedChapter]

    def chapter_text(self, chapter_id: str | None) -> str:
        if chapter_id is None:
            return self.full_text
        for ch in self.chapters:
            if ch.id == chapter_id:
                return ch.text
        raise KeyError(chapter_id)

    def to_meta_chapters(self) -> list[Chapter]:
        return [c.to_chapter() for c in self.chapters]

    def save(self, path: Path) -> None:
        path.write_text(
            json.dumps(
                {
                    "filename": self.filename,
                    "full_text": self.full_text,
                    "chapters": [
                        {
                            "id": c.id,
                            "title": c.title,
                            "order": c.order,
                            "text": c.text,
                        }
                        for c in self.chapters
                    ],
                },
                ensure_ascii=False,
            ),
            encoding="utf-8",
        )

    @classmethod
    def load(cls, path: Path) -> "ParsedDocument":
        data = json.loads(path.read_text(encoding="utf-8"))
        return cls(
            filename=data["filename"],
            full_text=data["full_text"],
            chapters=[
                ParsedChapter(
                    id=c["id"],
                    title=c["title"],
                    order=c["order"],
                    text=c["text"],
                )
                for c in data["chapters"]
            ],
        )


def _extract_text(path: Path, filename: str) -> str:
    lower = filename.lower()
    if lower.endswith(".pdf"):
        from pypdf import PdfReader

        reader = PdfReader(str(path))
        return "\n".join(page.extract_text() or "" for page in reader.pages)
    if lower.endswith(".docx"):
        from docx import Document

        doc = Document(str(path))
        return "\n".join(p.text for p in doc.paragraphs if p.text.strip())
    return path.read_text(encoding="utf-8", errors="replace")


def _split_chapters(text: str) -> list[tuple[str, str]]:
    lines = text.splitlines()
    markers: list[tuple[int, str]] = []
    for i, line in enumerate(lines):
        stripped = line.strip()
        if stripped and CHAPTER_LINE.match(stripped):
            markers.append((i, stripped))

    if not markers:
        return [("Full document", text.strip())]

    sections: list[tuple[str, str]] = []
    for idx, (start, title) in enumerate(markers):
        end = markers[idx + 1][0] if idx + 1 < len(markers) else len(lines)
        body = "\n".join(lines[start:end]).strip()
        sections.append((title, body))
    return sections


def parse_document(path: Path, filename: str) -> ParsedDocument:
    text = _extract_text(path, filename).strip()
    if not text:
        raise ValueError("No text could be extracted from the document")

    raw_sections = _split_chapters(text)
    chapters = [
        ParsedChapter(
            id=f"ch-{uuid.uuid4().hex[:8]}",
            title=title,
            order=i + 1,
            text=body,
        )
        for i, (title, body) in enumerate(raw_sections)
    ]
    return ParsedDocument(filename=filename, full_text=text, chapters=chapters)


if __name__ == "__main__":
    sample = """Chapter 1: Intro
First chapter body here.

Chapter 2: Details
Second chapter with more content."""
    doc = ParsedDocument(
        filename="sample.txt",
        full_text=sample,
        chapters=[
            ParsedChapter(id="a", title=t, order=i + 1, text=b)
            for i, (t, b) in enumerate(_split_chapters(sample))
        ],
    )
    assert len(doc.chapters) == 2
    assert "First chapter" in doc.chapters[0].text
    print("parser self-check ok")
