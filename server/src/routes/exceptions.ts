import { Router } from "express";
import { sendSuccess } from "../utils/api-response";
import { paginationMetadata, paginationMiddleware } from "../middleware/pagination";
import { z } from "zod";
import { validateParams } from "../middleware/validation";
import { DataQualityRepository } from "../models/data-quality-repository";

export const exceptionsRouter = Router();
const repository = new DataQualityRepository();
const reportParams = z.object({ reportId: z.string().uuid() });

exceptionsRouter.get("/exceptions", paginationMiddleware, async (request, response, next) => {
  try {
    const { page, pageSize } = (response.locals as { pagination: { page: number; pageSize: number } }).pagination;
    const result = await repository.list({ page, pageSize, status: typeof request.query.status === "string" ? request.query.status : undefined, severity: typeof request.query.severity === "string" ? request.query.severity : undefined });
    return sendSuccess(response, { items: result.items, pagination: paginationMetadata(result.totalItems, page, pageSize) });
  } catch (error) { return next(error); }
});

exceptionsRouter.get("/reports/:reportId/exceptions", validateParams(reportParams), paginationMiddleware, async (request, response, next) => {
  try {
  const { page, pageSize } = (response.locals as { pagination: { page: number; pageSize: number } }).pagination;
  const result = await repository.list({ page, pageSize, reportId: request.params.reportId });
  return sendSuccess(response, { items: result.items, pagination: paginationMetadata(result.totalItems, page, pageSize) });
  } catch (error) { return next(error); }
});
