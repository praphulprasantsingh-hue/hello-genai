import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import WarningPanel from "../components/WarningPanel";
import DataTable from "../components/DataTable";
import { useConfiguration } from "../hooks/useConfiguration";
import { useReports } from "../hooks/useReports";
import { useSourceStatus } from "../hooks/useSourceStatus";
import type { ReportListItem } from "@weekly-jira-report/shared";
import { useSchedule } from "../hooks/useSchedule";

export default function Dashboard() {
  const config = useConfiguration(); const reports = useReports(1, 5); const sources = useSourceStatus(); const schedule = useSchedule();
  const recent = reports.data?.data.items ?? [];
  const columns = [
    { key: "period", header: "Period", render: (report: ReportListItem) => <Link to={`/reports/${report.id}`}>{report.periodStart.slice(0, 10)} – {report.periodEnd.slice(0, 10)}</Link> },
    { key: "rag", header: "RAG", render: (report: ReportListItem) => report.ragStatus },
    { key: "review", header: "Review", render: (report: ReportListItem) => report.status },
  ];
  const source = sources.data?.data[0];
  return <section className="page-stack"><PageHeader kicker="REPORTING WORKSPACE" title="Dashboard" description="Check your sources and prepare a weekly report draft." action={<Link className="button button--primary" to="/reports/new">Generate report</Link>} />{config.isError && <WarningPanel title="Configuration could not load">{config.error.message}</WarningPanel>}<div className="dashboard-grid"><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">SOURCE</span><h2>Jira status</h2></div><StatusBadge status={source?.status ?? (sources.isLoading ? "Checking" : "Unknown")} tone={source?.status === "available" ? "success" : source?.status === "unavailable" ? "danger" : "neutral"} /></div><p className="muted">{source?.message ?? (source?.checkedAt ? `Last checked ${new Date(source.checkedAt).toLocaleString()}` : "Connectivity is checked using the configured Jira site.")}</p></section><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">SETUP</span><h2>Configuration</h2></div><Link to="/configuration">Edit</Link></div><p className="muted">{config.data?.data.configuration?.name ?? "No configuration saved yet."}</p>{!config.data?.data.configuration && <Link className="button button--secondary" to="/configuration">Configure Jira scope</Link>}</section><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">SCHEDULE</span><h2>Weekly report</h2></div><StatusBadge status={schedule.data?.data.enabled ? "Enabled" : "Disabled"} tone={schedule.data?.data.enabled ? "success" : "neutral"} /></div><p className="muted">{schedule.data?.data.nextRunAt ? `Next run ${new Date(schedule.data.data.nextRunAt).toLocaleString()} (${schedule.data.data.timeZone})` : "Set a local weekly schedule in Configuration."}</p></section></div><section className="panel"><div className="panel-heading"><div><span className="panel-kicker">ACTIVITY</span><h2>Recent reports</h2></div><Link to="/history">View history</Link></div>{reports.isLoading ? <p role="status">Loading recent reports…</p> : recent.length ? <DataTable caption="Recent reports" columns={columns} rows={recent} getRowKey={(report) => report.id} /> : <p className="muted">No reports have been generated.</p>}</section></section>;
}
