import { useState } from "react";
import {
  CheckCircle2,
  Loader2,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import {
  generateQuiz,
  gradeAttempt,
  submitAttempt,
  uploadDocument,
  type DocumentMeta,
  type GradeResult,
  type QuestionType,
  type Quiz,
} from "../api";
import { DashboardLayout } from "../components/layout/DashboardLayout";
import { QuizPdfDownloads } from "../components/QuizPdfDownloads";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { FileUpload } from "../components/ui/FileUpload";
import { StepIndicator, type StepId } from "../components/ui/StepIndicator";

const QUESTION_TYPES: { value: QuestionType; label: string; desc: string }[] = [
  { value: "open_ended", label: "Open ended", desc: "Written answers" },
  { value: "true_false", label: "True / false", desc: "Quick checks" },
  { value: "multiple_choice", label: "Multiple choice", desc: "4 options" },
];

export default function CreatorPage() {
  const [step, setStep] = useState<StepId>("upload");
  const [document, setDocument] = useState<DocumentMeta | null>(null);
  const [chapterId, setChapterId] = useState<string | "whole">("whole");
  const [types, setTypes] = useState<QuestionType[]>(["multiple_choice"]);
  const [countMode, setCountMode] = useState<"exact" | "range">("exact");
  const [exactCount, setExactCount] = useState(5);
  const [minCount, setMinCount] = useState(3);
  const [maxCount, setMaxCount] = useState(8);
  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [answers, setAnswers] = useState<Record<string, string | boolean>>({});
  const [grade, setGrade] = useState<GradeResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleUpload(file: File) {
    setLoading(true);
    setError(null);
    try {
      const doc = await uploadDocument(file);
      setDocument(doc);
      setChapterId("whole");
      setStep("configure");
    } catch {
      setError("Could not upload document.");
    } finally {
      setLoading(false);
    }
  }

  async function handleGenerate() {
    if (!document) return;
    setLoading(true);
    setError(null);
    try {
      const generated = await generateQuiz({
        document_id: document.id,
        chapter_id: chapterId === "whole" ? null : chapterId,
        question_types: types,
        question_count:
          countMode === "exact"
            ? { mode: "exact", count: exactCount }
            : { mode: "range", min_count: minCount, max_count: maxCount },
      });
      setQuiz(generated);
      setAnswers({});
      setGrade(null);
      setStep("quiz");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Could not generate quiz.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit() {
    if (!quiz) return;
    setLoading(true);
    setError(null);
    try {
      const payload = quiz.questions.map((q) => ({
        question_id: q.id,
        answer: answers[q.id] ?? "",
      }));
      const { attempt_id } = await submitAttempt(quiz.id, payload);
      const result = await gradeAttempt(attempt_id);
      setGrade(result);
      setStep("results");
    } catch {
      setError("Could not grade quiz.");
    } finally {
      setLoading(false);
    }
  }

  function toggleType(t: QuestionType) {
    setTypes((prev) =>
      prev.includes(t) ? prev.filter((x) => x !== t) : [...prev, t],
    );
  }

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 outline-none transition focus:border-primary-500 focus:ring-2 focus:ring-primary-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white";

  return (
    <DashboardLayout title="Create quiz" subtitle="Upload, configure, generate, and grade">
      <div className="w-full space-y-6">
        <Card className="!p-4">
          <StepIndicator current={step} />
        </Card>

        {error && (
          <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900 dark:bg-red-950 dark:text-red-300">
            {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-2 text-sm text-primary-600 dark:text-primary-400">
            <Loader2 className="h-4 w-4 animate-spin" />
            Working…
          </div>
        )}

        {step === "upload" && (
          <Card title="Upload document" description="PDF, DOCX, TXT, or Markdown">
            <FileUpload
              accept=".pdf,.doc,.docx,.txt,.md"
              disabled={loading}
              onFile={(file) => void handleUpload(file)}
            />
          </Card>
        )}

        {step === "configure" && document && (
          <Card
            title="Configure quiz"
            description={`Source: ${document.filename}`}
            headerAction={
              <button
                type="button"
                onClick={() => setStep("upload")}
                className="text-sm text-primary-600 hover:underline dark:text-primary-400"
              >
                Change file
              </button>
            }
          >
            <div className="space-y-6">
              <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                Scope
                <select
                  className={inputClass}
                  value={chapterId}
                  onChange={(e) => setChapterId(e.target.value as string | "whole")}
                >
                  <option value="whole">Whole document</option>
                  {document.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      {ch.title}
                    </option>
                  ))}
                </select>
              </label>

              <div>
                <p className="text-sm font-medium text-slate-700 dark:text-slate-300">Question types</p>
                <div className="mt-3 grid gap-3 sm:grid-cols-3">
                  {QUESTION_TYPES.map(({ value, label, desc }) => {
                    const selected = types.includes(value);
                    return (
                      <button
                        key={value}
                        type="button"
                        onClick={() => toggleType(value)}
                        className={`rounded-xl border p-4 text-left transition ${
                          selected
                            ? "border-primary-500 bg-primary-50 ring-2 ring-primary-500/20 dark:border-primary-600 dark:bg-primary-950/50"
                            : "border-slate-200 hover:border-slate-300 dark:border-slate-700 dark:hover:border-slate-600"
                        }`}
                      >
                        <p className="font-medium text-slate-900 dark:text-white">{label}</p>
                        <p className="mt-1 text-xs text-slate-500">{desc}</p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                  Question count
                  <select
                    className={inputClass}
                    value={countMode}
                    onChange={(e) => setCountMode(e.target.value as "exact" | "range")}
                  >
                    <option value="exact">Exact number</option>
                    <option value="range">Range</option>
                  </select>
                </label>
                {countMode === "exact" ? (
                  <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                    Number of questions
                    <input
                      type="number"
                      min={1}
                      max={100}
                      className={inputClass}
                      value={exactCount}
                      onChange={(e) => setExactCount(Number(e.target.value))}
                    />
                  </label>
                ) : (
                  <>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Min
                      <input
                        type="number"
                        min={1}
                        max={100}
                        className={inputClass}
                        value={minCount}
                        onChange={(e) => setMinCount(Number(e.target.value))}
                      />
                    </label>
                    <label className="block text-sm font-medium text-slate-700 dark:text-slate-300">
                      Max
                      <input
                        type="number"
                        min={1}
                        max={100}
                        className={inputClass}
                        value={maxCount}
                        onChange={(e) => setMaxCount(Number(e.target.value))}
                      />
                    </label>
                  </>
                )}
              </div>

              <Button
                icon={Sparkles}
                disabled={types.length === 0 || loading}
                onClick={() => void handleGenerate()}
              >
                Generate quiz
              </Button>
            </div>
          </Card>
        )}

        {step === "quiz" && quiz && (
          <>
            <Card className="!p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Export for offline use</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Download the quiz and answer key as separate PDFs — handy for classrooms or printouts.
                  </p>
                </div>
                <QuizPdfDownloads quizId={quiz.id} onError={setError} />
              </div>
            </Card>

            <Card title="Take the quiz" description={quiz.title}>
            <ol className="space-y-6">
              {quiz.questions.map((q, i) => (
                <li
                  key={q.id}
                  className="rounded-xl border border-slate-100 bg-slate-50 p-5 dark:border-slate-800 dark:bg-slate-800/50"
                >
                  <p className="text-xs font-semibold uppercase tracking-wide text-primary-600 dark:text-primary-400">
                    Question {i + 1}
                  </p>
                  <p className="mt-2 font-medium text-slate-900 dark:text-white">{q.prompt}</p>
                  {q.type === "true_false" && (
                    <div className="mt-3 flex flex-wrap items-center gap-4">
                      {[true, false].map((val) => {
                        const selected = answers[q.id] === val;
                        return (
                          <label
                            key={String(val)}
                            className={`inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-1.5 text-sm transition ${
                              selected
                                ? "border-primary-600 bg-primary-50 text-primary-800 dark:border-primary-500 dark:bg-primary-950 dark:text-primary-200"
                                : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-900"
                            }`}
                          >
                            <span
                              className={`flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 ${
                                selected ? "border-primary-600" : "border-slate-300 dark:border-slate-600"
                              }`}
                            >
                              {selected && (
                                <span className="h-1.5 w-1.5 rounded-full bg-primary-600" />
                              )}
                            </span>
                            <input
                              type="radio"
                              className="sr-only"
                              name={q.id}
                              checked={selected}
                              onChange={() =>
                                setAnswers((a) => ({ ...a, [q.id]: val }))
                              }
                            />
                            {val ? "True" : "False"}
                          </label>
                        );
                      })}
                    </div>
                  )}
                  {q.type === "multiple_choice" && q.options && (
                    <div className="mt-4 space-y-2">
                      {q.options.map((opt) => (
                        <label
                          key={opt}
                          className={`flex cursor-pointer items-center gap-3 rounded-xl border px-4 py-3 text-sm transition ${
                            answers[q.id] === opt
                              ? "border-primary-500 bg-primary-50 dark:bg-primary-950/50"
                              : "border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900"
                          }`}
                        >
                          <input
                            type="radio"
                            name={q.id}
                            checked={answers[q.id] === opt}
                            onChange={() => setAnswers((a) => ({ ...a, [q.id]: opt }))}
                          />
                          {opt}
                        </label>
                      ))}
                    </div>
                  )}
                  {q.type === "open_ended" && (
                    <textarea
                      rows={4}
                      className={`${inputClass} mt-4`}
                      placeholder="Write your answer…"
                      value={(answers[q.id] as string) ?? ""}
                      onChange={(e) => setAnswers((a) => ({ ...a, [q.id]: e.target.value }))}
                    />
                  )}
                </li>
              ))}
            </ol>
            <div className="mt-6">
              <Button icon={Send} disabled={loading} onClick={() => void handleSubmit()}>
                Submit for grading
              </Button>
            </div>
          </Card>
          </>
        )}

        {step === "results" && grade && quiz && (
          <>
            <Card className="!p-4">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="font-medium text-slate-900 dark:text-white">Download PDFs</p>
                  <p className="text-sm text-slate-500 dark:text-slate-400">
                    Save the quiz questions and answer key to reuse or share elsewhere.
                  </p>
                </div>
                <QuizPdfDownloads quizId={quiz.id} onError={setError} />
              </div>
            </Card>

            <Card>
              <div className="flex flex-col items-center text-center sm:flex-row sm:text-left">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400">
                  <CheckCircle2 className="h-8 w-8" />
                </div>
                <div className="mt-4 sm:mt-0 sm:ml-6">
                  <p className="text-sm text-slate-500">Your score</p>
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">
                    {grade.total_score} / {grade.max_score}
                  </p>
                  <p className="mt-2 text-slate-600 dark:text-slate-400">{grade.summary}</p>
                </div>
              </div>
            </Card>

            <Card title="Question feedback">
              <ul className="space-y-4">
                {grade.feedback.map((f, i) => (
                  <li
                    key={f.question_id}
                    className="rounded-xl border border-slate-100 p-4 dark:border-slate-800"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-slate-900 dark:text-white">
                        Question {i + 1}
                      </span>
                      <span className="rounded-full bg-primary-50 px-3 py-1 text-xs font-semibold text-primary-700 dark:bg-primary-950 dark:text-primary-300">
                        {f.score} / {f.max_score}
                      </span>
                    </div>
                    <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{f.comment}</p>
                    {f.highlights.length > 0 && (
                      <ul className="mt-3 space-y-1">
                        {f.highlights.map((h) => (
                          <li key={h} className="flex items-start gap-2 text-sm text-slate-500">
                            <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-primary-500" />
                            {h}
                          </li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
              <div className="mt-6">
                <Button variant="secondary" icon={RefreshCw} onClick={() => setStep("configure")}>
                  Create another quiz
                </Button>
              </div>
            </Card>
          </>
        )}
      </div>
    </DashboardLayout>
  );
}
