# AI Assisted Quiz Creator

Upload a document, configure a quiz, generate questions with AI, save to your account, and get AI grading with comments after participation.

## Concept

1. **Upload** a document (PDF, DOCX, TXT, etc.)
2. **Scope** — if the document has chapters, pick one chapter or the whole document
3. **Configure** — question types (open-ended, true/false, multiple choice) and count (exact number or range)
4. **Generate** — AI produces a quiz from the selected content
5. **Save** — quiz is stored in the user's account
6. **Participate** — someone takes the quiz
7. **Grade** — AI scores answers and returns comments and highlights

## Stack

- **Backend:** Python, FastAPI
- **Frontend:** React (Vite)

## Project layout

```
backend/     FastAPI API
frontend/    React UI
```

## Local development

### Backend

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

UI: http://localhost:5173

## What's implemented

- **Document parsing** — PDF, DOCX, TXT/MD; chapter detection from headings
- **AI generation** — OpenAI or Anthropic when a key is set; local fallback otherwise
- **AI grading** — per-question scores, comments, and highlights
- **Saved quizzes** — persisted to `uploads/quizzes.json` across restarts
- **Answer hiding** — correct answers never sent to the quiz UI

## Configuration

Copy `backend/.env.example` to `backend/.env` and set `OPENAI_API_KEY` and/or `ANTHROPIC_API_KEY`.

With `LLM_PROVIDER=auto` (default), OpenAI is used if its key is set; otherwise Anthropic. Set `LLM_PROVIDER=anthropic` to force Anthropic when both keys exist.

## API

| Endpoint | Purpose |
|----------|---------|
| `POST /documents` | Upload document, parse text, detect chapters |
| `GET /documents/{id}` | Document metadata and chapter list |
| `POST /quizzes/generate` | Generate quiz from document scope + config |
| `GET /quizzes` | List saved quizzes |
| `GET /quizzes/{id}` | Quiz for taking (no answers) |
| `GET /quizzes/{id}/export/quiz` | Download quiz as PDF (questions only) |
| `GET /quizzes/{id}/export/answers` | Download answer key as PDF |
| `POST /quizzes/{id}/attempts` | Submit answers |
| `POST /quizzes/attempts/{id}/grade` | AI grade + feedback |

Auth and multi-user accounts are not wired yet.
