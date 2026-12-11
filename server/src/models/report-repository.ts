import { query } from "./database";

export type ReportReviewState = "Draft" | "Needs Correction" | "Reviewed";

export interface ReportRecord {
  id: string;
  generationId: string;
  configurationRevisionId: string;
  periodStart: Date;
  periodEnd: Date;
  jiraScope: string;
  teamName: string;
  reviewState: ReportReviewState;
  markdown: string;
  normalizedSnapshot: unknown;
  metadata: Record<string, unknown>;
  reviewNotes: string | null;
  reviewedAt: Date | null;
  reviewerLabel?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export type NewReport = Omit<ReportRecord, "createdAt" | "updatedAt">;
export interface ReportListFilters { periodStart?: string; periodEnd?: string; status?: ReportReviewState }

interface ReportRow {
  id: string;
  generation_id: string;
  configuration_revision_id: string;
  period_start: Date;
  period_end: Date;
  jira_scope: string;
  team_name: string;
  review_state: ReportReviewState;
  markdown: string;
  normalized_snapshot: unknown;
  metadata: Record<string, unknown>;
  review_notes: string | null;
  reviewed_at: Date | null;
  reviewer_label: string | null;
  created_at: Date;
  updated_at: Date;
}

function mapReport(row: ReportRow): ReportRecord {
  return {
    id: row.id,
    generationId: row.generation_id,
    configurationRevisionId: row.configuration_revision_id,
    periodStart: row.period_start,
    periodEnd: row.period_end,
    jiraScope: row.jira_scope,
    teamName: row.team_name,
    reviewState: row.review_state,
    markdown: row.markdown,
    normalizedSnapshot: row.normalized_snapshot,
    metadata: row.metadata,
    reviewNotes: row.review_notes,
    reviewedAt: row.reviewed_at,
    reviewerLabel: row.reviewer_label,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
}

const reportColumns = `id, generation_id, configuration_revision_id,
  period_start, period_end, jira_scope, team_name, review_state, markdown,
  normalized_snapshot, metadata, review_notes, reviewed_at, reviewer_label, created_at, updated_at`;

export interface ReportRepository {
  create(report: NewReport): Promise<ReportRecord>;
  findById(id: string): Promise<ReportRecord | null>;
  list(page: number, pageSize: number, filters?: ReportListFilters): Promise<{ reports: ReportRecord[]; totalItems: number }>;
  updateReview(id: string, state: ReportReviewState, notes?: string | null): Promise<ReportRecord | null>;
  delete(id: string): Promise<boolean>;
}

export class PostgresReportRepository implements ReportRepository {
  async create(report: NewReport): Promise<ReportRecord> {
    const result = await query<ReportRow>(`
      INSERT INTO reports (
        id, generation_id, configuration_revision_id, period_start, period_end,
        jira_scope, team_name, review_state, markdown, normalized_snapshot,
        metadata, review_notes, reviewed_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)
      RETURNING ${reportColumns}
    `, [
      report.id,
      report.generationId,
      report.configurationRevisionId,
      report.periodStart,
      report.periodEnd,
      report.jiraScope,
      report.teamName,
      report.reviewState,
      report.markdown,
      report.normalizedSnapshot,
      report.metadata,
      report.reviewNotes,
      report.reviewedAt,
    ]);
    return mapReport(result.rows[0]);
  }

  async findById(id: string): Promise<ReportRecord | null> {
    const result = await query<ReportRow>(
      `SELECT ${reportColumns} FROM reports WHERE id = $1`,
      [id],
    );
    return result.rows[0] ? mapReport(result.rows[0]) : null;
  }

  async list(page: number, pageSize: number, filters: ReportListFilters = {}): Promise<{ reports: ReportRecord[]; totalItems: number }> {
    const offset = (page - 1) * pageSize;
    const predicates: string[] = [];
    const values: unknown[] = [];
    if (filters.periodStart) { values.push(filters.periodStart); predicates.push(`period_start >= $${values.length}::date`); }
    if (filters.periodEnd) { values.push(filters.periodEnd); predicates.push(`period_end <= $${values.length}::date`); }
    if (filters.status) { values.push(filters.status); predicates.push(`review_state = $${values.length}`); }
    const where = predicates.length ? `WHERE ${predicates.join(" AND ")}` : "";
    values.push(pageSize, offset);
    const [rows, count] = await Promise.all([
      query<ReportRow>(`
        SELECT ${reportColumns} FROM reports ${where}
        ORDER BY created_at DESC, id
        LIMIT $${values.length - 1} OFFSET $${values.length}
      `, values),
      query<{ count: string }>(`SELECT COUNT(*)::text AS count FROM reports ${where}`, values.slice(0, -2)),
    ]);
    return {
      reports: rows.rows.map(mapReport),
      totalItems: Number(count.rows[0]?.count ?? "0"),
    };
  }

  async updateReview(
    id: string,
    state: ReportReviewState,
    notes?: string | null,
    reviewerLabel?: string | null,
  ): Promise<ReportRecord | null> {
    const result = await query<ReportRow>(`
      UPDATE reports
      SET review_state = $1::text,
          review_notes = $2,
          reviewed_at = CASE WHEN $1::text = 'Reviewed' THEN NOW() ELSE NULL END,
          reviewer_label = $4,
          updated_at = NOW()
      WHERE id = $3
      RETURNING ${reportColumns}
    `, [state, notes ?? null, id, reviewerLabel ?? null]);
    return result.rows[0] ? mapReport(result.rows[0]) : null;
  }

  async delete(id: string): Promise<boolean> {
    const result = await query("DELETE FROM reports WHERE id = $1", [id]);
    return result.rowCount === 1;
  }
}
