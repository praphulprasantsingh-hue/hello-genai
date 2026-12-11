import type { ReactNode } from "react";

interface EmptyStateProps {
  title: string;
  children: ReactNode;
  action?: ReactNode;
}

export default function EmptyState({ title, children, action }: EmptyStateProps) {
  return (
    <section className="panel empty-panel" aria-label={title}>
      <span className="empty-panel__icon" aria-hidden="true">↗</span>
      <h2>{title}</h2>
      <div className="muted">{children}</div>
      {action && <div className="empty-panel__action">{action}</div>}
    </section>
  );
}
