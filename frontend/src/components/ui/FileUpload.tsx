import { CloudUpload } from "lucide-react";
import { useState } from "react";
import { Button } from "./Button";
import { Upload } from "./Upload";

interface FileUploadProps {
  accept?: string;
  disabled?: boolean;
  onFile: (file: File) => void;
}

export function FileUpload({ accept, disabled, onFile }: FileUploadProps) {
  const [fileName, setFileName] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  return (
    <div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          if (!disabled) setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragOver(false);
          if (disabled) return;
          const file = e.dataTransfer.files[0];
          if (file) {
            setFileName(file.name);
            onFile(file);
          }
        }}
        className={`flex overflow-hidden rounded-lg border transition ${
          dragOver
            ? "border-primary-500 ring-2 ring-primary-500/20"
            : "border-gray-200 dark:border-dark-500"
        }`}
      >
        <div className="flex min-w-0 flex-1 items-center bg-white px-3 py-2.5 text-sm text-gray-500 dark:bg-dark-900 dark:text-dark-300">
          <span className="truncate">{fileName ?? "No file chosen"}</span>
        </div>
        <Upload
          accept={accept}
          disabled={disabled}
          onChange={(files) => {
            const file = files[0];
            if (file) {
              setFileName(file.name);
              onFile(file);
            }
          }}
        >
          {(uploadProps) => (
            <Button
              color="primary"
              unstyled={false}
              className="shrink-0 gap-2 rounded-none px-4 py-2.5"
              {...uploadProps}
            >
              <CloudUpload className="size-5" aria-hidden />
              <span>Choose File</span>
            </Button>
          )}
        </Upload>
      </div>
      <p className="mt-2 text-xs text-gray-500 dark:text-dark-300">
        PDF, DOCX, TXT, or Markdown — drag and drop onto the field above.
      </p>
    </div>
  );
}
