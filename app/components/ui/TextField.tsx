import { useId, type InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  label: string;
};

export function TextField({
  className = "",
  error,
  id,
  label,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;

  return (
    <label className="grid gap-1 text-sm font-medium text-slate-800" htmlFor={inputId}>
      {label}
      <input
        aria-describedby={error ? errorId : undefined}
        aria-invalid={Boolean(error)}
        className={`rounded-md border border-slate-300 px-3 py-2 text-slate-950 ${className}`}
        id={inputId}
        {...props}
      />
      {error ? (
        <span className="text-sm text-red-700" id={errorId}>
          {error}
        </span>
      ) : null}
    </label>
  );
}
