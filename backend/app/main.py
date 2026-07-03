from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import documents, quizzes

app = FastAPI(
    title="AI Quiz Creator",
    description="Upload documents, generate quizzes, grade with AI.",
    version="0.1.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents.router)
app.include_router(quizzes.router)


@app.get("/health")
def health() -> dict[str, str]:
    return {"status": "ok"}
