import { randomUUID } from "node:crypto";
import { query } from "../models/database";
import { ReportGenerationService } from "../services/report-generation-service";
import { ScheduleService } from "./schedule-service";
import { previousSevenDayPeriod } from "../services/metricsService";

const schedules = new ScheduleService();
const generations = new ReportGenerationService();
let timer: NodeJS.Timeout | undefined;
let polling = false;

export async function runWeeklyReportJob(now = new Date()): Promise<boolean> {
  if (polling) return false;
  polling = true;
  try {
    const due = await schedules.claimDue(now);
    if (!due) return false;
    const revisionResult = await query<{ settings: { timeZone: string } }>("SELECT settings FROM configuration_revisions WHERE id=(SELECT current_revision_id FROM configurations ORDER BY updated_at DESC LIMIT 1)");
    const zone = revisionResult.rows[0]?.settings.timeZone ?? due.schedule.timeZone;
    const period = previousSevenDayPeriod(due.scheduledAt, zone);
    const idempotencyKey = `weekly:${due.scheduledAt.toISOString()}`;
    const created = await generations.create({ periodStart: period.start, periodEnd: period.end, idempotencyKey }, `schedule-${randomUUID()}`);
    const terminal = await waitForTerminal(created.generation.id);
    if (terminal === "Failed") {
      const retry = await generations.create({ periodStart: period.start, periodEnd: period.end, idempotencyKey: `${idempotencyKey}:retry-1` }, `schedule-retry-${randomUUID()}`);
      await waitForTerminal(retry.generation.id);
    }
    return true;
  } finally { polling = false; }
}

async function waitForTerminal(generationId: string): Promise<string | null> {
  for (let attempt = 0; attempt < 31; attempt += 1) {
    const result = await query<{ state: string }>("SELECT state FROM report_generations WHERE id=$1", [generationId]);
    const state = result.rows[0]?.state;
    if (state === "Completed" || state === "Failed" || state === "Cancelled") return state;
    await new Promise((resolve) => setTimeout(resolve, 2_000));
  }
  return null;
}

export function startWeeklyReportJob(intervalMs = 30_000): () => void {
  if (timer) return () => stopWeeklyReportJob();
  timer = setInterval(() => { void runWeeklyReportJob().catch(() => undefined); }, intervalMs);
  timer.unref();
  void runWeeklyReportJob().catch(() => undefined);
  return () => stopWeeklyReportJob();
}
export function stopWeeklyReportJob(): void { if (timer) clearInterval(timer); timer = undefined; }
