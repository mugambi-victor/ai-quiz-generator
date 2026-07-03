export type QuestionType = "open_ended" | "true_false" | "multiple_choice";

export interface Chapter {
  id: string;
  title: string;
  order: number;
}

export interface DocumentMeta {
  id: string;
  filename: string;
  chapters: Chapter[];
}

export interface QuizQuestion {
  id: string;
  type: QuestionType;
  prompt: string;
  options?: string[] | null;
  correct_answer?: string | boolean | null;
}

export interface Quiz {
  id: string;
  document_id: string;
  chapter_id: string | null;
  title: string;
  questions: QuizQuestion[];
}

export interface QuestionFeedback {
  question_id: string;
  score: number;
  max_score: number;
  comment: string;
  highlights: string[];
}

export interface GradeResult {
  attempt_id: string;
  total_score: number;
  max_score: number;
  summary: string;
  feedback: QuestionFeedback[];
}

const API = "/api";

async function apiError(res: Response, fallback: string): Promise<never> {
  try {
    const body = await res.json();
    throw new Error(body.detail ?? fallback);
  } catch (e) {
    if (e instanceof Error && e.message !== fallback) throw e;
    throw new Error(fallback);
  }
}

export async function uploadDocument(file: File): Promise<DocumentMeta> {
  const form = new FormData();
  form.append("file", file);
  const res = await fetch(`${API}/documents`, { method: "POST", body: form });
  if (!res.ok) await apiError(res, "Upload failed");
  return res.json();
}

export async function generateQuiz(body: {
  document_id: string;
  chapter_id: string | null;
  question_types: QuestionType[];
  question_count: {
    mode: "exact" | "range";
    count?: number;
    min_count?: number;
    max_count?: number;
  };
}): Promise<Quiz> {
  const res = await fetch(`${API}/quizzes/generate`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!res.ok) await apiError(res, "Generate failed");
  return res.json();
}

export async function submitAttempt(
  quizId: string,
  answers: { question_id: string; answer: string | boolean }[],
): Promise<{ attempt_id: string }> {
  const res = await fetch(`${API}/quizzes/${quizId}/attempts`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ answers }),
  });
  if (!res.ok) throw new Error("Submit failed");
  return res.json();
}

export async function gradeAttempt(attemptId: string): Promise<GradeResult> {
  const res = await fetch(`${API}/quizzes/attempts/${attemptId}/grade`, {
    method: "POST",
  });
  if (!res.ok) throw new Error("Grade failed");
  return res.json();
}

export async function downloadQuizPdf(quizId: string, kind: "quiz" | "answers"): Promise<void> {
  const path = kind === "quiz" ? "quiz" : "answers";
  const res = await fetch(`${API}/quizzes/${quizId}/export/${path}`);
  if (!res.ok) await apiError(res, "Download failed");

  const blob = await res.blob();
  const disposition = res.headers.get("Content-Disposition");
  const match = disposition?.match(/filename="?([^";\n]+)"?/);
  const filename = match?.[1] ?? (kind === "quiz" ? "quiz.pdf" : "answer-key.pdf");

  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}
