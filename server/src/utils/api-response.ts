import { Response } from "express";
import type { ApiErrorResponse, ApiSuccess, Warning } from "@weekly-jira-report/shared";

export function sendSuccess<T>(
  response: Response,
  data: T,
  warnings: Warning[] = [],
  status = 200,
): Response<ApiSuccess<T>> {
  const requestId = String(response.locals.requestId ?? "unknown");
  return response.status(status).json({ data, warnings, requestId });
}

export function sendError(
  response: Response,
  status: number,
  code: string,
  message: string,
  field: string | null = null,
): Response<ApiErrorResponse> {
  const requestId = String(response.locals.requestId ?? "unknown");
  return response.status(status).json({
    error: { code, message, field, requestId },
    requestId,
  });
}
