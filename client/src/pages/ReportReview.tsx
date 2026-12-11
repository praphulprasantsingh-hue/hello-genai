import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import PageHeader from "../components/PageHeader";
import StatusBadge from "../components/StatusBadge";
import WarningPanel from "../components/WarningPanel";
import { apiRequest } from "../api/client";

interface ReportDetail { id: string; periodStart: string; periodEnd: string; reviewState: "Draft" | "Needs Correction" | "Reviewed"; reviewNotes: string | null; reviewerLabel: string | null; markdown: string; metadata: Record<string, unknown> }
export default function ReportReview() {
  const { reportId = "" } = useParams();
  const qc = useQueryClient();
  const report = useQuery({ queryKey: ["reports", reportId], queryFn: () => apiRequest<ReportDetail>(`/reports/${encodeURIComponent(reportId)}`), enabled: Boolean(reportId) });
  const [notes, setNotes] = useState("");
  const [reviewer, setReviewer] = useState("");
  const [message, setMessage] = useState("");
  const content = report.data?.data;
  const review = async (status: "Reviewed" | "Needs Correction") => {
    try { await apiRequest(`/reports/${encodeURIComponent(reportId)}/review`, { method: "POST", body: JSON.stringify({ status, notes, reviewerLabel: reviewer }) }); setMessage(`Report marked ${status}.`); await qc.invalidateQueries({ queryKey: ["reports", reportId] }); }
    catch (error) { setMessage(error instanceof Error ? error.message : "Review update failed."); }
  };
  const exportReport = async () => {
    try {
      let result: Awaited<ReturnType<typeof apiRequest<{ filename: string; markdown: string; contentType: string }>>>;
      try { result = await apiRequest<{ filename: string; markdown: string; contentType: string }>(`/reports/${encodeURIComponent(reportId)}/export`, { method: "POST", body: JSON.stringify({ overwrite: false }) }); }
      catch (error) {
        if (!(error instanceof Error) || !("code" in error) || error.code !== "EXPORT_FILE_EXISTS" || !window.confirm("A report with this filename already exists. Overwrite it?")) throw error;
        result = await apiRequest<{ filename: string; markdown: string; contentType: string }>(`/reports/${encodeURIComponent(reportId)}/export`, { method: "POST", body: JSON.stringify({ overwrite: true }) });
      }
      const blob = new Blob([result.data.markdown], { type: result.data.contentType });
      const url = URL.createObjectURL(blob); const anchor = document.createElement("a"); anchor.href = url; anchor.download = result.data.filename; anchor.click(); URL.revokeObjectURL(url); setMessage("Markdown exported locally.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Export failed."); }
  };
  const copy = async () => { if (!content || content.reviewState !== "Reviewed") return; try { await navigator.clipboard.writeText(content.markdown); setMessage("Markdown copied to clipboard."); } catch { setMessage("Clipboard access is unavailable in this browser."); } };
  return <section className="page-stack"><PageHeader kicker="REPORT REVIEW" title="Review report" description={content ? `${content.periodStart.slice(0, 10)} to ${content.periodEnd.slice(0, 10)}` : `Report ${reportId}`} action={<Link className="button button--secondary" to="/history">Back to history</Link>} />{report.isLoading && <p role="status">Loading report…</p>}{report.isError && <WarningPanel title="Report unavailable">{report.error.message}</WarningPanel>}{content && <><section className="panel"><div className="panel-heading"><h2>Draft status</h2><StatusBadge status={content.reviewState} tone={content.reviewState === "Reviewed" ? "success" : content.reviewState === "Needs Correction" ? "warning" : "neutral"} /></div><p>Generated report drafts remain local. Copy and export become available after review.</p>{content.reviewNotes && <p><strong>Previous note:</strong> {content.reviewNotes}</p>}</section><section className="panel"><h2>Markdown preview</h2><pre className="markdown-preview">{content.markdown}</pre></section><section className="panel form-grid"><h2>Review and export</h2><label htmlFor="reviewer-label">Reviewer label</label><input id="reviewer-label" value={reviewer} onChange={(e) => setReviewer(e.target.value)} maxLength={120} /><label htmlFor="review-notes">Review notes</label><textarea id="review-notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} maxLength={4000} /><div className="form-actions"><button className="button button--secondary" disabled={content.reviewState !== "Reviewed"} onClick={() => void copy()}>Copy Markdown</button><button className="button button--secondary" onClick={() => void review("Needs Correction")}>Needs correction</button><button className="button button--primary" onClick={() => void review("Reviewed")}>Mark reviewed</button><button className="button button--primary" disabled={content.reviewState !== "Reviewed"} onClick={() => void exportReport()}>Export Markdown</button></div><p role="status" aria-live="polite">{message}</p></section></>}</section>;
}
