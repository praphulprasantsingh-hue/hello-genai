import type { DataQualityException } from "@weekly-jira-report/shared";
import { query } from "./database";

interface ExceptionRow { id: string; report_id: string | null; exception_type: DataQualityException["type"]; affected_section: string; source_type: string; source_identifier: string | null; field_name: string | null; message: string; severity: DataQualityException["severity"]; resolution_status: DataQualityException["resolutionStatus"]; detected_at: Date; resolved_at: Date | null }
const columns = "id, report_id, exception_type, affected_section, source_type, source_identifier, field_name, message, severity, resolution_status, detected_at, resolved_at";
const map = (row: ExceptionRow): DataQualityException => ({ id: row.id, reportId: row.report_id ?? "", type: row.exception_type, affectedSection: row.affected_section, sourceType: row.source_type, sourceIdentifier: row.source_identifier, fieldName: row.field_name, message: row.message, severity: row.severity, resolutionStatus: row.resolution_status, detectedAt: row.detected_at.toISOString(), resolvedAt: row.resolved_at?.toISOString() ?? null });

export class DataQualityRepository {
  async list(input: { page: number; pageSize: number; reportId?: string; status?: string; severity?: string }) {
    const filters: string[] = []; const values: unknown[] = [];
    const add = (column: string, value?: string) => { if (value) { values.push(value); filters.push(`${column} = $${values.length}`); } };
    add("report_id", input.reportId); add("resolution_status", input.status); add("severity", input.severity);
    const where = filters.length ? `WHERE ${filters.join(" AND ")}` : "";
    const offset = (input.page - 1) * input.pageSize;
    const [rows, count] = await Promise.all([
      query<ExceptionRow>(`SELECT ${columns} FROM data_quality_exceptions ${where} ORDER BY detected_at DESC, id LIMIT $${values.length + 1} OFFSET $${values.length + 2}`, [...values, input.pageSize, offset]),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM data_quality_exceptions ${where}`, values),
    ]);
    return { items: rows.rows.map(map), totalItems: Number(count.rows[0]?.count ?? 0) };
  }
  async createMany(exceptions: Array<Omit<DataQualityException, "id" | "detectedAt" | "resolvedAt" | "resolutionStatus"> & { reportId?: string | null }>): Promise<void> {
    for (const item of exceptions) await query(`INSERT INTO data_quality_exceptions (id,report_id,exception_type,affected_section,source_type,source_identifier,field_name,message,severity) VALUES (gen_random_uuid(),$1,$2,$3,$4,$5,$6,$7,$8)`, [item.reportId ?? null, item.type, item.affectedSection, item.sourceType, item.sourceIdentifier, item.fieldName, item.message, item.severity]);
  }
  async resolve(id: string, status: "resolved" | "ignored"): Promise<boolean> { const result = await query("UPDATE data_quality_exceptions SET resolution_status=$1,resolved_at=NOW() WHERE id=$2", [status,id]); return result.rowCount === 1; }
}
