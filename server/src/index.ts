import { createApp } from "./app";
import { closeDatabase } from "./models/database";
import { runMigrations } from "./models/migrations";
import { getConfig } from "./config/config";
import { logger } from "./utils/logger";
import { startWeeklyReportJob } from "./scheduler/weeklyReportJob";
import { startReportWorker } from "./services/report-worker";

async function start(): Promise<void> {
  const config = getConfig();
  for (const warning of config.warnings) logger.warn("startup_configuration_warning", { warning });
  await runMigrations();
  const stopScheduler = startWeeklyReportJob();
  const stopWorker = startReportWorker();
  const app = createApp();
  const port = config.port;
  const server = app.listen(port, "0.0.0.0", () => {
    process.stdout.write(`Backend listening on port ${port}.\n`);
  });

  const shutdown = (): void => {
    stopScheduler();
    stopWorker();
    server.close(() => {
      void closeDatabase().finally(() => process.exit(0));
    });
  };
  process.once("SIGINT", shutdown);
  process.once("SIGTERM", shutdown);
}

void start().catch(async (error: unknown) => {
  const message = error instanceof Error ? error.message : "Unknown startup error.";
  process.stderr.write(`Backend startup failed: ${message}\n`);
  await closeDatabase().catch(() => undefined);
  process.exitCode = 1;
});
