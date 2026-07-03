import { useRef, type InputHTMLAttributes, type ReactNode } from "react";

interface UploadProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type" | "hidden" | "onChange" | "children"> {
  onChange?: (files: File[]) => void;
  children: (props: { onClick: () => void; disabled?: boolean }) => ReactNode;
}

/** Tailux Form/Upload — render-prop wrapper around a hidden file input */
export function Upload({ onChange, children, accept, disabled }: UploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  return (
    <>
      {children({
        onClick: () => {
          if (!disabled) inputRef.current?.click();
        },
        disabled,
      })}
      <input
        ref={inputRef}
        hidden
        type="file"
        accept={accept}
        disabled={disabled}
        onChange={(e) => {
          const files = e.currentTarget.files;
          if (files?.length) onChange?.(Array.from(files));
        }}
      />
    </>
  );
}
