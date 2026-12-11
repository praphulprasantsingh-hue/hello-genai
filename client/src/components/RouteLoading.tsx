export default function RouteLoading() {
  return (
    <div className="route-state" role="status" aria-live="polite">
      <span className="loading-indicator" aria-hidden="true" />
      <span>Loading workspace…</span>
    </div>
  );
}
