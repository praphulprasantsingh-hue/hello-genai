interface ValidationMessageProps {
  id: string;
  children: string;
}

export default function ValidationMessage({ id, children }: ValidationMessageProps) {
  return <p id={id} className="field-error" role="alert">{children}</p>;
}
