import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import DataTable from "../components/DataTable";
import StatusBadge from "../components/StatusBadge";
import WarningPanel from "../components/WarningPanel";
import { useReports } from "../hooks/useReports";
import type { ReportListItem } from "@weekly-jira-report/shared";
import { useState } from "react";

export default function ReportHistory() {
  const [page, setPage] = useState(1); const [periodStart, setPeriodStart] = useState(""); const [periodEnd, setPeriodEnd] = useState(""); const [status, setStatus] = useState(""); const [selected, setSelected] = useState<string[]>([]);
  const reports = useReports(page, 10, { periodStart: periodStart || undefined, periodEnd: periodEnd || undefined, status: status || undefined });
  const items = reports.data?.data.items ?? [];
  const pagination = reports.data?.data.pagination;
  const toggle = (id: string) => setSelected((current) => current.includes(id) ? current.filter((item) => item !== id) : current.length < 2 ? [...current, id] : [current[1], id]);
  const columns = [
    { key: "period", header: "Reporting period", render: (report: ReportListItem) => <Link to={`/reports/${report.id}`}>{report.periodStart.slice(0, 10)} – {report.periodEnd.slice(0, 10)}</Link> },
    { key: "generated", header: "Generated", render: (report: ReportListItem) => new Date(report.generatedAt).toLocaleString() },
    { key: "rag", header: "RAG", render: (report: ReportListItem) => <StatusBadge status={report.ragStatus} tone={report.ragStatus === "Red" ? "danger" : report.ragStatus === "Green" ? "success" : "warning"} /> },
    { key: "review", header: "Review", render: (report: ReportListItem) => report.status },
    { key: "version", header: "Configuration", render: (report: ReportListItem) => report.configurationVersion },
    { key: "compare", header: "Compare", render: (report: ReportListItem) => <label><input type="checkbox" aria-label={`Compare report ${report.periodStart.slice(0, 10)}`} checked={selected.includes(report.id)} onChange={() => toggle(report.id)} /> Select</label> },
    { key: "actions", header: "Actions", render: (report: ReportListItem) => <Link to={`/reports/${report.id}`}>Open, copy or export</Link> },
  ];
  const compared = items.filter((item) => selected.includes(item.id));
  return <section className="page-stack"><PageHeader kicker="ARCHIVE" title="Report history" description="Filter reports, review or export them, and compare provenance." />
    <div className="panel filter-row"><label htmlFor="history-start">Period from</label><input id="history-start" type="date" value={periodStart} onChange={(event) => { setPeriodStart(event.target.value); setPage(1); }} /><label htmlFor="history-end">Period through</label><input id="history-end" type="date" value={periodEnd} onChange={(event) => { setPeriodEnd(event.target.value); setPage(1); }} /><label htmlFor="history-status">Review status</label><select id="history-status" value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}><option value="">All</option><option>Draft</option><option>Needs Correction</option><option>Reviewed</option></select></div>
    {reports.isError && <WarningPanel title="Report history unavailable">{reports.error.message}</WarningPanel>}{reports.isLoading ? <p role="status">Loading reports…</p> : items.length ? <><DataTable caption="Report history" columns={columns} rows={items} getRowKey={(report) => report.id} /><nav className="form-actions" aria-label="Report history pages"><button className="button button--secondary" disabled={page <= 1} onClick={() => setPage((current) => current - 1)}>Previous page</button><span aria-live="polite">Page {pagination?.page ?? page} of {pagination?.totalPages ?? 1}</span><button className="button button--secondary" disabled={page >= (pagination?.totalPages ?? 1)} onClick={() => setPage((current) => current + 1)}>Next page</button></nav>{compared.length === 2 && <section className="panel" aria-label="Report comparison"><h2>Report comparison</h2><DataTable caption="Selected report metadata comparison" columns={[{ key: "field", header: "Field", render: (row: { field: string }) => row.field }, { key: "first", header: "First selected", render: (row: { first: string }) => row.first }, { key: "second", header: "Second selected", render: (row: { second: string }) => row.second }]} rows={[{ field: "Period", first: `${compared[0].periodStart.slice(0, 10)} – ${compared[0].periodEnd.slice(0, 10)}`, second: `${compared[1].periodStart.slice(0, 10)} – ${compared[1].periodEnd.slice(0, 10)}` }, { field: "RAG", first: compared[0].ragStatus, second: compared[1].ragStatus }, { field: "Review", first: compared[0].status, second: compared[1].status }, { field: "Configuration version", first: String(compared[0].configurationVersion), second: String(compared[1].configurationVersion) }]} getRowKey={(row) => row.field} /></section>}</> : <section className="panel empty-panel"><h2>No reports match these filters</h2><p>Change the reporting period or review status, or generate a new draft.</p><Link className="button button--primary" to="/reports/new">Generate a report</Link></section>}</section>;
}
