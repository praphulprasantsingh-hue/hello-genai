import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import WarningPanel from "../components/WarningPanel";
import StatusBadge from "../components/StatusBadge";
import { useConfiguration } from "../hooks/useConfiguration";
import { useStartGeneration, useGeneration, useCancelGeneration } from "../hooks/useGeneration";

export default function ReportGeneration() {
  const navigate = useNavigate();
  const configuration = useConfiguration();
  const start = useStartGeneration();
  const cancel = useCancelGeneration();
  const [periodStart, setPeriodStart] = useState("");
  const [periodEnd, setPeriodEnd] = useState("");
  const [generationId, setGenerationId] = useState("");
  const generation = useGeneration(generationId);
  const run = async (event: React.FormEvent) => {
    event.preventDefault();
    try { const result = await start.mutateAsync({ startDate: periodStart, endDate: periodEnd, idempotencyKey: crypto.randomUUID(), configurationVersion: configuration.data?.data.version }); setGenerationId(result.data.generation.id); }
    catch { /* Mutation state displays a safe error below. */ }
  };
  return (
    <section className="page-stack" aria-labelledby="generation-title">
      <PageHeader kicker="NEW DRAFT" title="Generate report" description="Choose a reporting period and start a review-ready draft." />
      {!configuration.isLoading && !configuration.data?.data.configuration && <section className="panel empty-panel"><h2>Configuration required</h2><p>Save and validate a Jira configuration before requesting a report.</p><Link className="button button--primary" to="/configuration">Configure Jira scope</Link></section>}
      {configuration.data?.data.configuration && <form className="panel form-grid" onSubmit={(event) => void run(event)}>
        <h2>Reporting period</h2>
        <label htmlFor="period-start">Start date (inclusive)</label><input id="period-start" type="date" value={periodStart} onChange={(e) => setPeriodStart(e.target.value)} />
        <label htmlFor="period-end">End date (exclusive)</label><input id="period-end" type="date" value={periodEnd} onChange={(e) => setPeriodEnd(e.target.value)} />
        <p className="muted">Leave both dates blank to use the previous seven calendar days in {configuration.data.data.configuration.timeZone}.</p>
        <button className="button button--primary" disabled={start.isPending || Boolean(generationId)}>{start.isPending ? "Starting…" : "Generate draft"}</button>
      </form>}
      {start.isError && <WarningPanel title="Generation could not start">{start.error.message}</WarningPanel>}
      {generationId && <section className="panel" aria-live="polite"><div className="panel-heading"><h2>Generation status</h2><StatusBadge status={generation.data?.data.generation.state ?? "Checking"} tone={generation.data?.data.generation.state === "Failed" ? "danger" : "neutral"} /></div><p>{generation.data?.data.generation.errorCode ? `Error code: ${generation.data.data.generation.errorCode}` : `Progress ${generation.data?.data.generation.progress ?? 0}%`}</p>{generation.data?.data.generation.reportId && <button className="button button--primary" onClick={() => navigate(`/reports/${generation.data!.data.generation.reportId}`)}>Review draft</button>}{["Queued", "Running"].includes(generation.data?.data.generation.state ?? "") && <button className="button button--secondary" onClick={() => cancel.mutate(generationId)}>Cancel generation</button>}</section>}
    </section>
  );
}
