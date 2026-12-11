import { RequestHandler } from "express";
import { logger } from "../utils/logger";

export const loggingMiddleware: RequestHandler = (request, response, next) => {
  const startedAt = Date.now();
  response.once("finish", () => {
    logger.info("http_request", {
      requestId: String(response.locals.requestId ?? "unknown"),
      method: request.method,
      path: request.path,
      statusCode: response.statusCode,
      durationMs: Date.now() - startedAt,
    });
  });
  next();
};
