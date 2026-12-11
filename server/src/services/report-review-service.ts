import { PostgresReportRepository, type ReportReviewState } from "../models/report-repository";

export class ReportReviewService {
  constructor(private readonly reports = new PostgresReportRepository()) {}
  async review(reportId: string, state: Exclude<ReportReviewState, "Draft">, notes?: string, reviewerLabel?: string) {
    if (notes && notes.length > 4000) throw Object.assign(new Error("Review notes cannot exceed 4,000 characters."), { status: 422, code: "REVIEW_NOTES_TOO_LONG" });
    if (reviewerLabel && reviewerLabel.length > 120) throw Object.assign(new Error("Reviewer label cannot exceed 120 characters."), { status: 422, code: "REVIEWER_LABEL_TOO_LONG" });
    const report = await this.reports.findById(reportId);
    if (!report) return null;
    const updated = await this.reports.updateReview(reportId, state, notes?.trim() || null, reviewerLabel?.trim() || null);
    return updated;
  }
}
