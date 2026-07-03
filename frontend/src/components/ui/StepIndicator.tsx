const steps = [
  { id: "upload", label: "Upload" },
  { id: "configure", label: "Configure" },
  { id: "quiz", label: "Take quiz" },
  { id: "results", label: "Results" },
] as const;

export type StepId = (typeof steps)[number]["id"];

export function StepIndicator({ current }: { current: StepId }) {
  const currentIndex = steps.findIndex((s) => s.id === current);

  return (
    <ol className="flex flex-wrap items-center gap-2 sm:gap-0">
      {steps.map((step, i) => {
        const done = i < currentIndex;
        const active = i === currentIndex;
        return (
          <li key={step.id} className="flex items-center">
            <div
              className={`flex items-center gap-2 rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-primary-600 text-white"
                  : done
                    ? "bg-primary-50 text-primary-700 dark:bg-primary-950 dark:text-primary-300"
                    : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
              }`}
            >
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full text-xs ${
                  active
                    ? "bg-white/20"
                    : done
                      ? "bg-primary-600 text-white"
                      : "bg-slate-200 dark:bg-slate-700"
                }`}
              >
                {done ? "✓" : i + 1}
              </span>
              <span className="hidden sm:inline">{step.label}</span>
            </div>
            {i < steps.length - 1 && (
              <div
                className={`mx-2 hidden h-px w-8 sm:block ${done ? "bg-primary-300 dark:bg-primary-700" : "bg-slate-200 dark:bg-slate-700"}`}
              />
            )}
          </li>
        );
      })}
    </ol>
  );
}
