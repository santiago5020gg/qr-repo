import { useId, type InputHTMLAttributes } from "react";

type TextFieldProps = InputHTMLAttributes<HTMLInputElement> & {
  error?: string;
  label: string;
};

export function TextField({
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  className = "",
  error,
  id,
  label,
  ...props
}: TextFieldProps) {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-error`;
  const describedBy = [ariaDescribedBy, error ? errorId : undefined]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="grid gap-1">
      <label className="text-sm font-medium text-slate-800" htmlFor={inputId}>
        {label}
      </label>
      <input
        className={`rounded-md border border-slate-300 px-3 py-2 text-slate-950 ${className}`}
        id={inputId}
        {...props}
        aria-describedby={describedBy || undefined}
        aria-invalid={error ? true : ariaInvalid}
      />
      {error ? (
        <span className="text-sm text-red-700" id={errorId}>
          {error}
        </span>
      ) : null}
    </div>
  );
}
