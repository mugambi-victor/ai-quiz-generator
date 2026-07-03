import { Download, KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { downloadQuizPdf } from "../api";
import { Button } from "./ui/Button";

interface QuizPdfDownloadsProps {
  quizId: string;
  onError?: (message: string) => void;
  className?: string;
}

export function QuizPdfDownloads({ quizId, onError, className = "" }: QuizPdfDownloadsProps) {
  const [loading, setLoading] = useState<"quiz" | "answers" | null>(null);

  async function handleDownload(kind: "quiz" | "answers") {
    setLoading(kind);
    try {
      await downloadQuizPdf(quizId, kind);
    } catch {
      onError?.(kind === "quiz" ? "Could not download quiz PDF." : "Could not download answer key.");
    } finally {
      setLoading(null);
    }
  }

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <Button
        variant="secondary"
        size="sm"
        disabled={loading !== null}
        icon={loading === "quiz" ? Loader2 : Download}
        className={loading === "quiz" ? "[&_svg]:animate-spin" : ""}
        onClick={() => void handleDownload("quiz")}
      >
        Quiz PDF
      </Button>
      <Button
        variant="secondary"
        size="sm"
        disabled={loading !== null}
        icon={loading === "answers" ? Loader2 : KeyRound}
        className={loading === "answers" ? "[&_svg]:animate-spin" : ""}
        onClick={() => void handleDownload("answers")}
      >
        Answer key PDF
      </Button>
    </div>
  );
}
