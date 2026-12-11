import { cloneElement, isValidElement, type ReactNode } from "react";
import ValidationMessage from "./ValidationMessage";

interface FormFieldProps {
  id: string;
  label: string;
  children: ReactNode;
  hint?: string;
  error?: string;
  required?: boolean;
}

export default function FormField({ id, label, children, hint, error, required }: FormFieldProps) {
  const hintId = hint ? `${id}-hint` : undefined;
  const errorId = error ? `${id}-error` : undefined;

  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}{required && <span aria-hidden="true"> *</span>}
        {required && <span className="sr-only"> (required)</span>}
      </label>
      {isValidElement(children)
        ? cloneElement(children as React.ReactElement<Record<string, unknown>>, {
            id,
            required,
            "aria-invalid": error ? true : undefined,
            "aria-describedby": [hintId, errorId].filter(Boolean).join(" ") || undefined,
          })
        : <div>{children}</div>}
      {hint && <p className="field-hint" id={hintId}>{hint}</p>}
      {error && <ValidationMessage id={errorId!}>{error}</ValidationMessage>}
    </div>
  );
}
