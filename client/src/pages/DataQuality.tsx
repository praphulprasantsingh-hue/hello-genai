import { Link } from "react-router-dom";
import PageHeader from "../components/PageHeader";
import DataTable from "../components/DataTable";
import WarningPanel from "../components/WarningPanel";
import { useExceptions } from "../hooks/useExceptions";
import type { DataQualityException } from "@weekly-jira-report/shared";
import { useState } from "react";
import { useConfiguration } from "../hooks/useConfiguration";

export default function DataQuality() {
  const [status, setStatus] = useState(""); const [severity, setSeverity] = useState("");
  const exceptions = useExceptions(undefined, { status: status || undefined, severity: severity || undefined });
  const configuration = useConfiguration();
  const items = exceptions.data?.data.items ?? [];
  const columns = [
    { key: "category", header: "Category", render: (item: DataQualityException) => item.type },
    { key: "section", header: "Report section", render: (item: DataQualityException) => item.affectedSection },
    { key: "source", header: "Source", render: (item: DataQualityException) => item.sourceType },
    { key: "source-link", header: "Source record", render: (item: DataQualityException) => item.sourceIdentifier && configuration.data?.data.configuration ? <a href={`${configuration.data.data.configuration.jiraBaseUrl.replace(/\/$/, "")}/browse/${encodeURIComponent(item.sourceIdentifier)}`} target="_blank" rel="noreferrer">{item.sourceIdentifier} (opens Jira)</a> : "Not available" },
    { key: "field", header: "Missing field", render: (item: DataQualityException) => item.fieldName ?? "Not set" },
    { key: "message", header: "Details", render: (item: DataQualityException) => item.message },
    { key: "resolution", header: "Resolution", render: (item: DataQualityException) => item.resolutionStatus },
    { key: "detected", header: "Detected", render: (item: DataQualityException) => new Date(item.detectedAt).toLocaleString() },
  ];
  return <section className="page-stack"><PageHeader kicker="SOURCE DETAILS" title="Data quality" description="Review missing fields, partial results, and unavailable sources." /><div className="panel filter-row"><label htmlFor="exception-status">Resolution</label><select id="exception-status" value={status} onChange={(event) => setStatus(event.target.value)}><option value="">All</option><option value="open">Open</option><option value="resolved">Resolved</option><option value="ignored">Ignored</option></select><label htmlFor="exception-severity">Severity</label><select id="exception-severity" value={severity} onChange={(event) => setSeverity(event.target.value)}><option value="">All</option><option value="info">Info</option><option value="warning">Warning</option><option value="error">Error</option></select><Link to="/configuration">Update configuration</Link><Link to="/reports/new">Retry with a new report</Link></div>{exceptions.isError && <WarningPanel title="Data quality unavailable">{exceptions.error.message}</WarningPanel>}{exceptions.isLoading ? <p role="status">Loading exceptions…</p> : items.length ? <DataTable caption="Data quality exceptions" columns={columns} rows={items} getRowKey={(item) => item.id} /> : <section className="panel empty-panel"><h2>No exceptions to show</h2><p>Data-quality exceptions will appear after a report has been generated.</p><Link to="/reports/new">Generate a report</Link></section>}</section>;
}
