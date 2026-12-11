import { Router } from "express";
import type { ApiSuccess } from "@weekly-jira-report/shared";
import { pingDatabase } from "../models/database";

export const healthRouter = Router();

healthRouter.get("/health", async (_request, response) => {
  const requestId = String(response.locals.requestId ?? "unknown");
  try {
    await pingDatabase();
    const body: ApiSuccess<{ application: string; database: string; checkedAt: string }> = {
      data: {
        application: "ready",
        database: "ready",
        checkedAt: new Date().toISOString(),
      },
      warnings: [],
      requestId,
    };
    response.status(200).json(body);
  } catch {
    const body: ApiSuccess<{ application: string; database: string; checkedAt: string }> = {
      data: {
        application: "ready",
        database: "unavailable",
        checkedAt: new Date().toISOString(),
      },
      warnings: [{
        code: "DATABASE_UNAVAILABLE",
        message: "The application database is unavailable.",
        section: "health",
      }],
      requestId,
    };
    response.status(503).json(body);
  }
});
