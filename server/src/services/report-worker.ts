import { randomUUID } from "node:crypto";
import { chmod, mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { getPool, query } from "../models/database";
import { PostgresReportRepository } from "../models/report-repository";
import { PostgresGenerationRepository } from "../models/generation-repository";
import { PostgresConfigurationRepository } from "../models/configuration-repository";
import { JiraApiError, JiraRestClient, mapWithConcurrency } from "../jira/jira-client";
import { normalizeJiraData } from "./jira-normalization-service";
import { buildReportContent } from "./reportService";
import { previousSevenDayPeriod } from "./metricsService";
import type { ReportConfiguration } from "@weekly-jira-report/shared";
import type { PoolClient } from "pg";
import { JiraNormalizationRepository } from "../models/jira-normalization-repository";
import { DataQualityRepository } from "../models/data-quality-repository";
import { buildScopedJql } from "../jira/jql";

interface GenerationInput { id: string; configuration_revision_id: string; settings: ReportConfiguration; idempotency_key: string; period_start: string | null; period_end: string | null }
let running = false;
const queuedGenerationIds: Array<{ id: string; period?: { start: string; end: string } }> = [];

export async function runGeneration(generationId: string, requestedPeriod?: { start: string; end: string }): Promise<void> {
  if (running) { queuedGenerationIds.push({ id: generationId, period: requestedPeriod }); return; }
  running = true;
  let client: PoolClient | undefined;
  const generations = new PostgresGenerationRepository();
  let createdReportId: string | null = null;
  let createdOutputPath: string | null = null;
  try {
    client = await getPool().connect();
    const lock = await client.query<{ locked: boolean }>("SELECT pg_try_advisory_lock(914235, 1) AS locked");
    if (!lock.rows[0]?.locked) return;
    const data = await query<GenerationInput>(`
      SELECT g.id, g.configuration_revision_id, r.settings, g.idempotency_key, g.period_start::text, g.period_end::text
      FROM report_generations g JOIN configuration_revisions r ON r.id = g.configuration_revision_id
      WHERE g.id = $1 AND g.state = 'Queued'
    `, [generationId]);
    const job = data.rows[0];
    if (!job) return;
    const cancellation = await query<{ cancellation_requested: boolean }>("SELECT cancellation_requested FROM report_generations WHERE id=$1", [generationId]);
    if (cancellation.rows[0]?.cancellation_requested) { await query("UPDATE report_generations SET state='Cancelled',updated_at=NOW() WHERE id=$1", [generationId]); return; }
    await generations.transition(generationId, ["Queued"], "Running", 5);
    const credentials = { email: process.env.JIRA_EMAIL ?? "", apiToken: process.env.JIRA_API_TOKEN ?? "" };
    const baseUrl = job.settings.jiraBaseUrl;
    if (!process.env.JIRA_BASE_URL || !credentials.email || !credentials.apiToken) throw Object.assign(new Error("Jira credentials are not configured."), { code: "JIRA_NOT_CONFIGURED" });
    if (new URL(process.env.JIRA_BASE_URL).origin !== new URL(baseUrl).origin) throw Object.assign(new Error("Configured Jira host does not match the credential host."), { code: "JIRA_HOST_MISMATCH" });
    const defaultPeriod = previousSevenDayPeriod(new Date(), job.settings.timeZone);
    const period = requestedPeriod ?? { start: job.period_start ?? defaultPeriod.start, end: job.period_end ?? defaultPeriod.end };
    const jql = buildScopedJql(job.settings);
    const jira = new JiraRestClient(baseUrl, credentials);
    const retrievedAt = new Date();
    const fields = ["summary", "issuetype", "status", "statuscategorychangedate", "assignee", "priority", "created", "resolutiondate", "duedate", "labels", "sprint", "issuelinks", "project", "flagged", "progress", "epic-link", ...Object.values(job.settings.sapFieldMappings).map((mapping) => mapping.fieldId)];
    const fetched = await jira.searchAllIssues<Record<string, unknown>>(jql, fields, generationId, 100, async () => {
      const state = await query<{ cancellation_requested: boolean }>("SELECT cancellation_requested FROM report_generations WHERE id=$1", [generationId]);
      if (state.rows[0]?.cancellation_requested) {
        await query("UPDATE report_generations SET state='Cancelled',updated_at=NOW() WHERE id=$1 AND state='Running'", [generationId]);
        throw Object.assign(new Error("Generation cancelled."), { code: "GENERATION_CANCELLED" });
      }
      await query("UPDATE report_generations SET updated_at=NOW() WHERE id=$1 AND state='Running'", [generationId]);
    });
    if (fetched.partial) throw Object.assign(new Error("Required Jira issue retrieval was incomplete."), { code: "JIRA_PARTIAL_REQUIRED_SOURCE" });
    const cancelAfterRetrieval = await query<{ cancellation_requested: boolean }>("SELECT cancellation_requested FROM report_generations WHERE id=$1", [generationId]);
    if (cancelAfterRetrieval.rows[0]?.cancellation_requested) { await query("UPDATE report_generations SET state='Cancelled',updated_at=NOW() WHERE id=$1", [generationId]); return; }
    await generations.transition(generationId, ["Running"], "Running", 65);
    const sprintResults = await mapWithConcurrency(job.settings.jiraScope.boardIds, 3, async (boardId) => {
      try { return { status: "fulfilled" as const, value: await jira.getBoardSprints<Record<string, unknown>>(boardId, generationId) }; }
      catch { return { status: "rejected" as const }; }
    });
    const sprintFailures = sprintResults.filter((result) => result.status === "rejected").length;
    const sprintWarnings = sprintFailures ? ["Sprint enrichment was unavailable for one or more configured Jira boards."] : [];
    const rawSprints = sprintResults.flatMap((result, index) => result.status === "fulfilled" ? result.value.map((sprint) => ({ sprint, boardId: job.settings.jiraScope.boardIds[index] })) : []);
    const normalized = normalizeJiraData({ rawIssues: fetched.issues, rawSprints, baseUrl, configuration: job.settings, retrievedAt, optionalSourcesPartial: sprintFailures > 0 });
    const { issues, sprints, milestones } = normalized;
    const built = buildReportContent({ issues, sprints, milestones, configuration: job.settings, period, generatedAt: retrievedAt, warnings: sprintWarnings, providedExceptions: normalized.exceptions, ...(sprintFailures && sprintFailures < sprintResults.length ? { partialSections: ["planned"] } : {}), ...(sprintFailures && sprintFailures === sprintResults.length ? { unavailableSections: ["planned"] } : {}) });
    const reportId = randomUUID();
    createdReportId = reportId;
    const snapshot = { issues, sprints, milestones, groups: built.groups, metrics: built.metrics, rag: built.rag, exceptions: built.exceptions };
    const availability = built.availability;
    const metadata = { generatedAt: retrievedAt.toISOString(), configurationVersion: Number((job.settings as unknown as { version?: number }).version ?? 1), warnings: [...fetched.warnings, ...sprintWarnings], partial: sprintWarnings.length > 0, rag: built.rag, reportContent: built, sourceAvailability: availability };
    await new PostgresReportRepository().create({ id: reportId, generationId, configurationRevisionId: job.configuration_revision_id, periodStart: new Date(`${period.start}T00:00:00.000Z`), periodEnd: new Date(`${period.end}T00:00:00.000Z`), jiraScope: job.settings.jiraScope.projectKeys.join(","), teamName: job.settings.teamRules.teamName, reviewState: "Draft", markdown: built.markdown, normalizedSnapshot: snapshot, metadata, reviewNotes: null, reviewedAt: null });
    await new JiraNormalizationRepository().saveReportInputs({ reportId, issues, sprints, milestones, metrics: built.metrics, period, requestId: generationId, sourceUrl: `${baseUrl}/rest/api/3/search/jql`, responseStatus: fetched.responseStatus, startedAt: retrievedAt, endedAt: new Date(), partial: fetched.partial, availability });
    await new DataQualityRepository().createMany(built.exceptions.map(({ detectedAt: _detected, resolvedAt: _resolved, resolutionStatus: _resolution, ...item }) => ({ ...item, reportId })));
    const outputDirectory = path.resolve(job.settings.outputDirectory);
    await mkdir(outputDirectory, { recursive: true, mode: 0o700 });
    const filename = `jira-weekly-${period.start}-to-${period.end}-${reportId}.md`;
    if (Buffer.byteLength(built.markdown, "utf8") > 10 * 1024 * 1024) throw Object.assign(new Error("The generated report exceeds the 10 MB size limit."), { code: "REPORT_SIZE_LIMIT" });
    createdOutputPath = path.join(outputDirectory, filename);
    await writeFile(createdOutputPath, built.markdown, { encoding: "utf8", mode: 0o600, flag: "wx" });
    if (process.platform !== "win32") { await chmod(outputDirectory, 0o700); await chmod(createdOutputPath, 0o600); }
    await query("UPDATE report_generations SET state='Completed', progress=100, report_id=$1, updated_at=NOW() WHERE id=$2 AND state='Running'", [reportId, generationId]);
  } catch (error) {
    const code = error instanceof JiraApiError ? `JIRA_${error.kind.toUpperCase().replace(/-/g, "_")}` : (error as { code?: string })?.code ?? "GENERATION_FAILED";
    if (code !== "GENERATION_CANCELLED") await query("UPDATE report_generations SET state='Failed', error_code=$1, updated_at=NOW() WHERE id=$2 AND state IN ('Queued','Running')", [code, generationId]).catch(() => undefined);
    if (createdReportId) await new PostgresReportRepository().delete(createdReportId).catch(() => false);
    if (createdOutputPath) await import("node:fs/promises").then(({ unlink }) => unlink(createdOutputPath!).catch(() => undefined));
  } finally {
    if (client) { await client.query("SELECT pg_advisory_unlock(914235, 1)").catch(() => undefined); client.release(); }
    running = false;
    const queued = queuedGenerationIds.shift();
    if (queued) void runGeneration(queued.id, queued.period).catch(() => undefined);
  }
}

let workerTimer: NodeJS.Timeout | undefined;
export function startReportWorker(intervalMs = 3_000): () => void {
  if (workerTimer) return () => stopReportWorker();
  void recoverStaleGenerations().catch(() => undefined);
  workerTimer = setInterval(() => {
    void query<{ id: string; period_start: string | null; period_end: string | null }>("SELECT id,period_start::text,period_end::text FROM report_generations WHERE state='Queued' ORDER BY created_at LIMIT 1")
      .then((result) => { const job = result.rows[0]; if (job) return runGeneration(job.id, job.period_start && job.period_end ? { start: job.period_start, end: job.period_end } : undefined); return undefined; })
      .catch(() => undefined);
  }, intervalMs);
  workerTimer.unref();
  return () => stopReportWorker();
}
export async function recoverStaleGenerations(): Promise<number> {
  const result = await query("UPDATE report_generations SET state='Queued',updated_at=NOW() WHERE state='Running' AND updated_at < NOW()-INTERVAL '2 minutes'");
  return result.rowCount ?? 0;
}
export function stopReportWorker(): void { if (workerTimer) clearInterval(workerTimer); workerTimer = undefined; }
