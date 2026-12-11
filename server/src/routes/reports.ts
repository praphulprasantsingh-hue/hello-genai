import { Router } from "express";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { validateBody, validateParams } from "../middleware/validation";
import { sendError, sendSuccess } from "../utils/api-response";
import { paginationMetadata, paginationMiddleware } from "../middleware/pagination";
import { PostgresReportRepository } from "../models/report-repository";
import { ReportGenerationService } from "../services/report-generation-service";
import { ReportReviewService } from "../services/report-review-service";
import { ReportExportService } from "../services/report-export-service";

export const reportsRouter = Router();
const reports = new PostgresReportRepository();
const generationService = new ReportGenerationService();
const reviewService = new ReportReviewService(reports);
const exportService = new ReportExportService(reports);
const reportParams = z.object({ reportId: z.string().uuid() });
const generationBody = z.object({ periodStart: z.string().optional(), periodEnd: z.string().optional(), configurationVersion: z.number().int().positive().optional() });
const reviewBody = z.object({ status: z.enum(["Reviewed", "Needs Correction"]), notes: z.string().max(4000).optional(), reviewerLabel: z.string().max(120).optional() });
const exportBody = z.object({ overwrite: z.boolean().default(false) });
const reportFilters = z.object({ periodStart: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), periodEnd: z.string().regex(/^\d{4}-\d{2}-\d{2}$/).optional(), status: z.enum(["Draft", "Needs Correction", "Reviewed"]).optional() });

reportsRouter.get("/reports", paginationMiddleware, async (_request, response, next) => {
  try {
    const { page, pageSize } = response.locals.pagination as { page: number; pageSize: number };
    const filters = reportFilters.parse(_request.query);
    const result = await reports.list(page, pageSize, filters);
    const items = result.reports.map((report) => ({ id: report.id, periodStart: report.periodStart.toISOString(), periodEnd: report.periodEnd.toISOString(), generatedAt: report.createdAt.toISOString(), status: report.reviewState, ragStatus: report.metadata.rag ?? "Not enough data", warningStatus: report.metadata.partial ? "partial" : Array.isArray(report.metadata.warnings) && report.metadata.warnings.length ? "warnings" : "none", configurationVersion: report.metadata.configurationVersion ?? 1, sourceAvailability: report.metadata.sourceAvailability ?? [] }));
    return sendSuccess(response, { items, pagination: paginationMetadata(result.totalItems, page, pageSize) });
  } catch (error) { return next(error); }
});

reportsRouter.post("/reports/generations", validateBody(generationBody), async (request, response, next) => {
  try {
    const body = response.locals.validatedBody as z.infer<typeof generationBody>;
    const suppliedKey = request.header("Idempotency-Key");
    if (suppliedKey !== undefined && (suppliedKey.length < 8 || suppliedKey.length > 200)) return sendError(response, 422, "INVALID_IDEMPOTENCY_KEY", "Idempotency-Key must contain between 8 and 200 characters.");
    const idempotencyKey = suppliedKey ?? randomUUID();
    const result = await generationService.create({ ...body, idempotencyKey }, String((response.locals as { requestId?: string }).requestId ?? "unknown"));
    return sendSuccess(response, result, [], result.reused ? 200 : 202);
  } catch (error) { return next(error); }
});

reportsRouter.get("/reports/:reportId/markdown", validateParams(reportParams), async (request, response, next) => {
  try {
    const report = await reports.findById(request.params.reportId);
    if (!report) return sendError(response, 404, "REPORT_NOT_FOUND", "The requested report was not found.");
    response.setHeader("Content-Type", "text/markdown; charset=utf-8");
    response.setHeader("Content-Disposition", `attachment; filename="jira-weekly-${report.periodStart.toISOString().slice(0, 10)}.md"`);
    return response.status(200).send(report.markdown);
  } catch (error) { return next(error); }
});

reportsRouter.post("/reports/:reportId/review", validateParams(reportParams), validateBody(reviewBody), async (request, response, next) => {
  try {
    const body = response.locals.validatedBody as z.infer<typeof reviewBody>;
    const report = await reviewService.review(request.params.reportId, body.status, body.notes, body.reviewerLabel);
    return report ? sendSuccess(response, report) : sendError(response, 404, "REPORT_NOT_FOUND", "The requested report was not found.");
  } catch (error) { return next(error); }
});

reportsRouter.post("/reports/:reportId/export", validateParams(reportParams), validateBody(exportBody), async (request, response, next) => {
  try {
    const body = response.locals.validatedBody as z.infer<typeof exportBody>;
    const exported = await exportService.export(request.params.reportId, body.overwrite);
    return exported ? sendSuccess(response, exported) : sendError(response, 404, "REPORT_NOT_FOUND", "The requested report was not found.");
  } catch (error) { return next(error); }
});

reportsRouter.post("/reports/:reportId/retry", (_request, response) =>
  sendError(response, 501, "NOT_IMPLEMENTED", "Report generation retry is not available yet."));

reportsRouter.delete("/reports/:reportId", validateParams(reportParams), async (request, response, next) => {
  try { return await reports.delete(request.params.reportId) ? sendSuccess(response, { deleted: true }) : sendError(response, 404, "REPORT_NOT_FOUND", "The requested report was not found."); }
  catch (error) { return next(error); }
});

reportsRouter.get("/reports/:reportId", validateParams(reportParams), async (request, response, next) => {
  try {
    const report = await reports.findById(request.params.reportId);
    return report ? sendSuccess(response, report) : sendError(response, 404, "REPORT_NOT_FOUND", "The requested report was not found.");
  } catch (error) { return next(error); }
});
