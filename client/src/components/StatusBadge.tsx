interface StatusBadgeProps {
  status: string;
  tone?: "neutral" | "success" | "warning" | "danger";
}

export default function StatusBadge({ status, tone = "neutral" }: StatusBadgeProps) {
  return <span className={`status-badge status-badge--${tone}`}>{status}</span>;
}
