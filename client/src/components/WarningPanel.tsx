interface WarningPanelProps {
  title: string;
  children: React.ReactNode;
}

export default function WarningPanel({ title, children }: WarningPanelProps) {
  return (
    <section className="warning-panel" role="status" aria-live="polite">
      <span className="warning-panel__icon" aria-hidden="true">!</span>
      <div><h2>{title}</h2><div>{children}</div></div>
    </section>
  );
}
