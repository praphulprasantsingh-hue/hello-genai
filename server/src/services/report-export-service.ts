import { chmod, open, mkdir } from "node:fs/promises";
import path from "node:path";
import { query } from "../models/database";
import { PostgresReportRepository } from "../models/report-repository";

export class ReportExportService {
  constructor(private readonly reports = new PostgresReportRepository()) {}
  async export(reportId: string, overwrite = false): Promise<{ filename: string; markdown: string; contentType: "text/markdown; charset=utf-8" } | null> {
    const report = await this.reports.findById(reportId);
    if (!report) return null;
    if (report.reviewState !== "Reviewed") throw Object.assign(new Error("Review the report before exporting it."), { status: 409, code: "REPORT_NOT_REVIEWED" });
    const settings = await query<{ settings: { outputDirectory: string } }>(`SELECT cr.settings FROM reports r JOIN configuration_revisions cr ON cr.id=r.configuration_revision_id WHERE r.id=$1`, [reportId]);
    const outputDirectory = path.resolve(settings.rows[0]?.settings.outputDirectory ?? "work/reports/generated");
    const filename = `jira-weekly-${report.periodStart.toISOString().slice(0, 10)}-to-${report.periodEnd.toISOString().slice(0, 10)}.md`;
    await mkdir(outputDirectory, { recursive: true, mode: 0o700 });
    const target = path.join(outputDirectory, filename);
    if (!overwrite) {
      try { const handle = await open(target, "wx", 0o600); await handle.writeFile(report.markdown, "utf8"); await handle.close(); }
      catch (error) {
        if ((error as NodeJS.ErrnoException).code === "EEXIST") throw Object.assign(new Error("A file with this name already exists; confirm overwrite to replace it."), { status: 409, code: "EXPORT_FILE_EXISTS" });
        throw error;
      }
    } else {
      const handle = await open(target, "w", 0o600); await handle.writeFile(report.markdown, "utf8"); await handle.close();
    }
    if (process.platform !== "win32") { await chmod(outputDirectory, 0o700); await chmod(target, 0o600); }
    return { filename, markdown: report.markdown, contentType: "text/markdown; charset=utf-8" };
  }
}
