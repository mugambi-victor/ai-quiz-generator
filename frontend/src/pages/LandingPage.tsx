import { Link } from "react-router-dom";
import {
  ArrowRight,
  BookMarked,
  BookOpenCheck,
  Brain,
  CheckCircle2,
  FileText,
  GraduationCap,
  Layers,
  Moon,
  Sparkles,
  Sun,
  Target,
  Upload,
  Users,
  Wand2,
  Zap,
} from "lucide-react";
import { useTheme } from "../context/ThemeContext";
import { Button } from "../components/ui/Button";

const audiences = [
  {
    icon: BookMarked,
    title: "Students & self-learners",
    tagline: "Study smarter, not longer",
    points: [
      "Turn lecture PDFs, textbook chapters, and notes into practice quizzes in minutes.",
      "Focus on one chapter at a time — or test yourself on the full document.",
      "Get instant feedback with scores, comments, and highlights on what to review.",
    ],
  },
  {
    icon: GraduationCap,
    title: "Teachers & trainers",
    tagline: "From syllabus to assessment, faster",
    points: [
      "Generate classroom-ready quizzes from your own teaching materials — no manual question writing.",
      "Mix open-ended, true/false, and multiple choice to match your learning objectives.",
      "Save time on prep so you can spend more time teaching and supporting students.",
    ],
  },
];

const features = [
  {
    icon: Upload,
    title: "Works with your real materials",
    description:
      "Upload PDFs, Word documents, or plain text. We extract the content and detect chapters so you can quiz on exactly what you read — not generic filler.",
  },
  {
    icon: Layers,
    title: "Chapter-level control",
    description:
      "Finished Chapter 3 but not Chapter 4? Scope your quiz to a single section or the entire document. You decide what gets tested.",
  },
  {
    icon: Wand2,
    title: "Flexible question design",
    description:
      "Choose open-ended, true/false, or multiple choice — or combine them. Set an exact count or a range, and let AI build a balanced quiz from your source.",
  },
  {
    icon: Brain,
    title: "Grounded in your content",
    description:
      "Questions are generated from the text you provide, not from thin air. That means quizzes that actually reflect what you studied or taught.",
  },
  {
    icon: BookOpenCheck,
    title: "AI grading with insight",
    description:
      "Submit your answers and receive a score plus per-question feedback — comments and highlights that show what you got right and where to improve.",
  },
  {
    icon: Zap,
    title: "Minutes, not hours",
    description:
      "What used to mean an evening of writing questions now takes a few clicks. Upload, configure, generate — then study or share.",
  },
];

const steps = [
  {
    step: "01",
    title: "Upload your document",
    text: "Drop a PDF, DOCX, or text file — lecture notes, a textbook chapter, a training manual, or your lesson plan.",
  },
  {
    step: "02",
    title: "Configure the quiz",
    text: "Pick a chapter or the whole document. Select question types and how many you want. You're in control.",
  },
  {
    step: "03",
    title: "Generate with AI",
    text: "QuizForge reads your material and produces a tailored set of questions grounded in the source text.",
  },
  {
    step: "04",
    title: "Take it & get graded",
    text: "Complete the quiz and receive an AI-powered score with detailed comments and highlights for review.",
  },
];

const outcomes = [
  "Close the gap between reading and remembering",
  "Self-test before exams with material you actually studied",
  "Build specialized quizzes for niche or advanced topics",
  "Reduce time spent writing assessment questions",
  "Create consistent quizzes from the same source document",
  "Give learners actionable feedback, not just a number",
];

export default function LandingPage() {
  const { theme, toggle } = useTheme();

  return (
    <div className="min-h-screen mesh-gradient">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-5 sm:px-6">
        <div className="flex items-center gap-2">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-600 text-white shadow-lg shadow-primary-600/30">
            <Sparkles className="h-5 w-5" />
          </div>
          <div>
            <span className="text-xl font-bold text-slate-900 dark:text-white">QuizForge</span>
            <p className="hidden text-xs text-slate-500 sm:block">AI-assisted quiz creation</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <a
            href="#for-learners"
            className="hidden text-sm font-medium text-slate-600 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 sm:inline"
          >
            For learners
          </a>
          <a
            href="#for-teachers"
            className="hidden text-sm font-medium text-slate-600 hover:text-primary-600 dark:text-slate-400 dark:hover:text-primary-400 sm:inline"
          >
            For teachers
          </a>
          <button
            type="button"
            onClick={toggle}
            className="rounded-xl border border-slate-200/80 bg-white/60 p-2.5 text-slate-600 backdrop-blur dark:border-slate-700 dark:bg-slate-900/60 dark:text-slate-300"
            aria-label="Toggle theme"
          >
            {theme === "dark" ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          </button>
          <Link to="/app">
            <Button size="sm">Create a quiz</Button>
          </Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="mx-auto max-w-6xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <div className="mx-auto max-w-3xl text-center">
          <span className="inline-flex items-center gap-2 rounded-full border border-primary-200 bg-primary-50 px-4 py-1.5 text-sm font-medium text-primary-700 dark:border-primary-800 dark:bg-primary-950 dark:text-primary-300">
            <Target className="h-4 w-4" />
            From PDF to practice quiz in minutes
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight text-slate-900 sm:text-6xl sm:leading-tight dark:text-white">
            You read the material.{" "}
            <span className="bg-gradient-to-r from-primary-600 to-primary-800 bg-clip-text text-transparent">
              Now prove you know it.
            </span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            QuizForge turns your PDFs and documents into personalized quizzes — then grades your
            answers with AI feedback. Built for anyone who studies from real texts and wants a
            faster way to check their understanding, and for educators who need quality assessments
            without spending hours writing questions.
          </p>
          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Link to="/app">
              <Button size="lg" icon={ArrowRight}>
                Create your first quiz
              </Button>
            </Link>
            <a href="#how-it-works">
              <Button variant="secondary" size="lg">
                See how it works
              </Button>
            </a>
          </div>
        </div>

        <div className="relative mx-auto mt-16 max-w-4xl">
          <div className="rounded-2xl border border-slate-200/80 bg-white/80 p-2 shadow-2xl shadow-primary-500/10 backdrop-blur dark:border-slate-700 dark:bg-slate-900/80">
            <div className="rounded-xl border border-slate-100 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-950">
              <div className="flex items-center gap-2 border-b border-slate-200 pb-4 dark:border-slate-800">
                <div className="h-3 w-3 rounded-full bg-red-400" />
                <div className="h-3 w-3 rounded-full bg-amber-400" />
                <div className="h-3 w-3 rounded-full bg-emerald-400" />
                <span className="ml-2 text-xs text-slate-500">
                  Chapter 4 — Organic Chemistry.pdf → Quiz (8 questions)
                </span>
              </div>
              <div className="mt-4 grid gap-4 sm:grid-cols-3">
                {[
                  { label: "Upload", sub: "Your PDF or notes" },
                  { label: "Configure", sub: "Chapter · types · count", active: true },
                  { label: "Grade", sub: "Score + feedback" },
                ].map(({ label, sub, active }) => (
                  <div
                    key={label}
                    className={`rounded-xl border p-4 ${
                      active
                        ? "border-primary-200 bg-primary-50 dark:border-primary-800 dark:bg-primary-950/50"
                        : "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                    }`}
                  >
                    <FileText className="mb-2 h-5 w-5 text-primary-600" />
                    <p className="text-sm font-semibold text-slate-900 dark:text-white">{label}</p>
                    <p className="mt-1 text-xs text-slate-500">{sub}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Origin / problem */}
      <section className="border-y border-slate-200/80 bg-white/60 py-16 dark:border-slate-800 dark:bg-slate-900/60">
        <div className="mx-auto max-w-3xl px-4 text-center sm:px-6">
          <p className="text-sm font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
            Why QuizForge exists
          </p>
          <h2 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">
            Reading is only half the work
          </h2>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            If you study from PDFs — textbooks, papers, course packs, certification guides — you
            know the feeling: you&apos;ve read the chapter, but you&apos;re not sure what actually
            stuck. Writing your own quiz questions takes time most of us don&apos;t have. Teachers
            face the same bottleneck at scale: turning lesson content into fair, useful assessments
            is repetitive and slow.
          </p>
          <p className="mt-4 text-lg leading-relaxed text-slate-600 dark:text-slate-400">
            QuizForge bridges that gap. Upload what you&apos;re studying or teaching, tell the AI
            what kind of quiz you need, and get questions pulled directly from your material — plus
            grading that explains <em>why</em> an answer works or doesn&apos;t.
          </p>
        </div>
      </section>

      {/* Audiences */}
      <section className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              Built for how you actually learn and teach
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-slate-600 dark:text-slate-400">
              Whether you&apos;re preparing for an exam or preparing a class, QuizForge meets you
              where your content already lives.
            </p>
          </div>
          <div className="mt-12 grid gap-8 lg:grid-cols-2">
            {audiences.map(({ icon: Icon, title, tagline, points }, i) => (
              <div
                key={title}
                id={i === 0 ? "for-learners" : "for-teachers"}
                className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900"
              >
                <div className="flex items-center gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
                    <Icon className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{title}</h3>
                    <p className="text-sm text-primary-600 dark:text-primary-400">{tagline}</p>
                  </div>
                </div>
                <ul className="mt-6 space-y-3">
                  {points.map((point) => (
                    <li key={point} className="flex gap-3 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-primary-500" />
                      {point}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="border-y border-slate-200/80 bg-white/50 py-20 dark:border-slate-800 dark:bg-slate-900/50">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">
              A complete workflow, not just a question generator
            </h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              From document upload to graded results — everything in one place.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, description }) => (
              <div
                key={title}
                className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm transition hover:border-primary-200 hover:shadow-md dark:border-slate-800 dark:bg-slate-900 dark:hover:border-primary-800"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-50 text-primary-600 dark:bg-primary-950 dark:text-primary-400">
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-slate-900 dark:text-white">How it works</h2>
            <p className="mt-3 text-slate-600 dark:text-slate-400">
              Four steps from document to done.
            </p>
          </div>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map(({ step, title, text }) => (
              <div
                key={step}
                className="relative rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <span className="text-3xl font-bold text-primary-200 dark:text-primary-900">{step}</span>
                <h3 className="mt-2 font-semibold text-slate-900 dark:text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-400">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Outcomes */}
      <section className="border-t border-slate-200/80 bg-slate-50/80 py-20 dark:border-slate-800 dark:bg-slate-900/40">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="grid items-center gap-12 lg:grid-cols-2">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wider text-primary-600 dark:text-primary-400">
                What you gain
              </p>
              <h2 className="mt-3 text-3xl font-bold text-slate-900 dark:text-white">
                Confidence that comes from testing yourself on the real thing
              </h2>
              <p className="mt-4 leading-relaxed text-slate-600 dark:text-slate-400">
                Generic quiz apps give you generic questions. QuizForge works from <strong className="font-medium text-slate-800 dark:text-slate-200">your</strong> PDFs
                and documents — so every question ties back to what you actually read or taught.
                That&apos;s the difference between passive review and active recall.
              </p>
              <Link to="/app" className="mt-8 inline-block">
                <Button icon={ArrowRight}>Try it with your next chapter</Button>
              </Link>
            </div>
            <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
              {outcomes.map((item) => (
                <li
                  key={item}
                  className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-700 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"
                >
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-primary-500" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20">
        <div className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="rounded-3xl bg-gradient-to-br from-primary-600 to-primary-800 px-8 py-14 text-center text-white shadow-xl shadow-primary-600/30">
            <h2 className="text-3xl font-bold">Your notes deserve better than highlight-and-hope</h2>
            <p className="mx-auto mt-4 max-w-xl text-lg text-primary-100">
              Upload a PDF, pick a chapter, and walk away with a quiz that tests what matters —
              whether you&apos;re studying for yourself or building assessments for a classroom.
            </p>
            <Link to="/app" className="mt-8 inline-block">
              <Button size="lg" variant="light" icon={ArrowRight}>
                Start for free
              </Button>
            </Link>
            <p className="mt-4 text-sm text-primary-200/80">No account required to try it out.</p>
          </div>
        </div>
      </section>

      <footer className="border-t border-slate-200 py-10 dark:border-slate-800">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 sm:flex-row sm:px-6">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary-600" />
            <span className="font-semibold text-slate-900 dark:text-white">QuizForge</span>
          </div>
          <p className="text-center text-sm text-slate-500">
            AI-assisted quizzes from the documents you already study and teach.
          </p>
          <Link to="/app" className="text-sm font-medium text-primary-600 hover:underline dark:text-primary-400">
            Open app →
          </Link>
        </div>
      </footer>
    </div>
  );
}
