import express from "express";
import { errorHandler } from "./middleware/errorHandler";
import { loggingMiddleware } from "./middleware/logging";
import { requestIdMiddleware } from "./middleware/requestId";
import { configurationRouter } from "./routes/configuration";
import { exceptionsRouter } from "./routes/exceptions";
import { generationsRouter } from "./routes/generations";
import { healthRouter } from "./routes/health";
import { reportsRouter } from "./routes/reports";
import { sourcesRouter } from "./routes/sources";
import { scheduleRouter } from "./routes/schedule";

export function createApp(): express.Express {
  const app = express();
  app.disable("x-powered-by");
  app.use(requestIdMiddleware);
  app.use(loggingMiddleware);
  app.use(express.json({ limit: "1mb", strict: true }));
  app.use("/api", healthRouter);
  app.use("/api/reports/generations", generationsRouter);
  app.use("/api", configurationRouter);
  app.use("/api", reportsRouter);
  app.use("/api", sourcesRouter);
  app.use("/api", exceptionsRouter);
  app.use("/api", scheduleRouter);
  app.use((_request, _response, next) => {
    const notFound = new Error("Route not found.") as Error & { status: number };
    notFound.status = 404;
    next(notFound);
  });
  app.use(errorHandler);
  return app;
}
