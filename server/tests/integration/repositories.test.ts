import { randomUUID } from "node:crypto";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import { PostgresConfigurationRepository } from "../../src/models/configuration-repository";
import { closeDatabase, query } from "../../src/models/database";
import { PostgresGenerationRepository } from "../../src/models/generation-repository";
import { NewReport, PostgresReportRepository } from "../../src/models/report-repository";
import { runMigrations } from "../../src/models/migrations";
import { FIXED_TEST_TIME } from "../fixtures/jira";
import { mkdtemp, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { ReportExportService } from "../../src/services/report-export-service";
import { ScheduleService } from "../../src/scheduler/schedule-service";
import { recoverStaleGenerations } from "../../src/services/report-worker";
import { JiraNormalizationRepository } from "../../src/models/jira-normalization-repository";
import type { Milestone, NormalizedIssue, Sprint, SectionAvailability } from "@weekly-jira-report/shared";

const testDatabaseUrl = process.env.TEST_DATABASE_URL;
const databaseTests = describe.skipIf(!testDatabaseUrl);

databaseTests("PostgreSQL repositories", () => {
  const configurations = new PostgresConfigurationRepository();
  const generations = new PostgresGenerationRepository();
  const reports = new PostgresReportRepository();
  const cleanup: Array<() => Promise<void>> = [];

  beforeAll(async () => {
    process.env.DATABASE_URL = testDatabaseUrl;
    await runMigrations();
  });

  afterEach(async () => {
    for (const remove of cleanup.splice(0).reverse()) await remove();
  });

  afterAll(async () => {
    await closeDatabase();
  });

  it("creates, reads, revises, rejects stale writes, and deletes configuration", async () => {
    const initial = await configurations.createInitial({ teamName: "Fixture team" });
    cleanup.push(async () => { await configurations.delete(initial.configurationId); });

    expect(initial.revision).toBe(1);
    expect((await configurations.getActive())?.id).toBe(initial.id);

    const updated = await configurations.update(1, { teamName: "Updated fixture team" });
    expect(updated.revision).toBe(2);
    await expect(configurations.update(1, { teamName: "Stale update" }))
      .rejects.toHaveProperty("name", "ConfigurationConflictError");

    expect(await configurations.delete(initial.configurationId)).toBe(true);
  });

  it("serializes concurrent configuration revisions and keeps snapshots immutable", async () => {
    const initial = await configurations.createInitial({ teamName: "Concurrent fixture" });
    cleanup.push(async () => { await configurations.delete(initial.configurationId); });
    const results = await Promise.allSettled([
      configurations.update(1, { teamName: "Concurrent A" }),
      configurations.update(1, { teamName: "Concurrent B" }),
    ]);
    expect(results.filter((result) => result.status === "fulfilled")).toHaveLength(1);
    expect(results.filter((result) => result.status === "rejected")).toHaveLength(1);
    expect((await configurations.getActive())?.revision).toBe(2);
  });

  it("creates, reads, updates, and deletes a generation idempotently", async () => {
    const configuration = await configurations.createInitial({ teamName: "Generation fixture" });
    const generationId = randomUUID();
    const idempotencyKey = randomUUID();
    cleanup.push(async () => {
      await generations.delete(generationId);
      await configurations.delete(configuration.configurationId);
    });

    const input = {
      id: generationId,
      idempotencyKey,
      requestHash: "a".repeat(64),
      configurationRevisionId: configuration.id,
      requestId: "test-request-1",
      idempotencyExpiresAt: new Date(FIXED_TEST_TIME.getTime() + 24 * 60 * 60 * 1000),
      periodStart: "2030-12-01",
      periodEnd: "2030-12-08",
    };
    const first = await generations.create(input);
    const replay = await generations.create({ ...input, id: randomUUID() });

    expect(first.created).toBe(true);
    expect(replay.created).toBe(false);
    expect(replay.generation.id).toBe(generationId);
    await expect(generations.create({ ...input, id: randomUUID(), requestHash: "c".repeat(64) })).rejects.toHaveProperty("name", "IdempotencyConflictError");
    expect((await generations.findById(generationId))?.state).toBe("Queued");
    expect(await generations.transition(generationId, ["Queued"], "Running", 30)).toBe(true);
    expect(await generations.requestCancellation(generationId)).toBe(true);
    expect((await generations.findById(generationId))?.cancellationRequested).toBe(true);
  });

  it("recovers stale running generations after a worker restart", async () => {
    const configuration = await configurations.createInitial({ teamName: "Recovery fixture" });
    const generationId = randomUUID();
    cleanup.push(async () => { await generations.delete(generationId); await configurations.delete(configuration.configurationId); });
    await generations.create({ id: generationId, idempotencyKey: randomUUID(), requestHash: "d".repeat(64), configurationRevisionId: configuration.id, requestId: null, idempotencyExpiresAt: new Date(Date.now() + 86_400_000) });
    expect(await generations.transition(generationId, ["Queued"], "Running", 25)).toBe(true);
    await query("UPDATE report_generations SET updated_at=NOW()-INTERVAL '3 minutes' WHERE id=$1", [generationId]);
    expect(await recoverStaleGenerations()).toBeGreaterThanOrEqual(1);
    expect((await generations.findById(generationId))?.state).toBe("Queued");
  });

  it("claims each due weekly schedule once and computes its next local occurrence", async () => {
    const schedules = new ScheduleService();
    await expect(schedules.update({ enabled: true, dayOfWeek: 1, localTime: "09:00", timeZone: "not/a-zone" })).rejects.toHaveProperty("code", "INVALID_SCHEDULE_TIMEZONE");
    const configured = await schedules.update({ enabled: true, dayOfWeek: 1, localTime: "09:00", timeZone: "America/New_York" });
    expect(configured.nextRunAt).toBeTruthy();
    await query("UPDATE weekly_schedules SET enabled=TRUE,next_run_at=NOW()-INTERVAL '1 minute' WHERE id='00000000-0000-4000-8000-000000000001'");
    try {
      const claims = await Promise.all([schedules.claimDue(), schedules.claimDue()]);
      expect(claims.filter(Boolean)).toHaveLength(1);
      expect(claims.find(Boolean)?.schedule.nextRunAt).toBeTruthy();
      expect(new Date(claims.find(Boolean)!.schedule.nextRunAt!).getTime()).toBeGreaterThan(Date.now());
      await query("UPDATE weekly_schedules SET next_run_at=NOW()-INTERVAL '8 days' WHERE id='00000000-0000-4000-8000-000000000001'");
      const missed = await schedules.claimDue();
      expect(missed?.schedule.missedRuns.length).toBeGreaterThan(0);
    } finally {
      await query("UPDATE weekly_schedules SET enabled=FALSE,next_run_at=NULL,locked_until=NULL WHERE id='00000000-0000-4000-8000-000000000001'");
    }
  });

  it("creates, reads, paginates, reviews, and deletes reports", async () => {
    const outputDirectory = await mkdtemp(path.join(tmpdir(), "jira-report-export-"));
    const configuration = await configurations.createInitial({ teamName: "Report fixture", outputDirectory });
    const generationId = randomUUID();
    const reportId = randomUUID();
    cleanup.push(async () => {
      await reports.delete(reportId);
      await generations.delete(generationId);
      await configurations.delete(configuration.configurationId);
      await rm(outputDirectory, { recursive: true, force: true });
    });

    await generations.create({
      id: generationId,
      idempotencyKey: randomUUID(),
      requestHash: "b".repeat(64),
      configurationRevisionId: configuration.id,
      requestId: null,
      idempotencyExpiresAt: new Date(FIXED_TEST_TIME.getTime() + 24 * 60 * 60 * 1000),
      periodStart: "2026-12-01",
      periodEnd: "2026-12-08",
    });

    const reportInput: NewReport = {
      id: reportId,
      generationId,
      configurationRevisionId: configuration.id,
      periodStart: new Date("2026-12-01T00:00:00Z"),
      periodEnd: new Date("2026-12-08T00:00:00Z"),
      jiraScope: "SAP",
      teamName: "Report fixture",
      reviewState: "Draft",
      markdown: "# Test draft\n",
      normalizedSnapshot: { issues: [] },
      metadata: { source: "fixture" },
      reviewNotes: null,
      reviewedAt: null,
    };
    const created = await reports.create(reportInput);
    expect(created.id).toBe(reportId);
    expect((await reports.findById(reportId))?.markdown).toBe("# Test draft\n");
    const retrievedAt = FIXED_TEST_TIME.toISOString();
    const normalizedIssue: NormalizedIssue = { id: "SAP-TEST-1", key: "SAP-TEST-1", url: "https://jira.example.invalid/browse/SAP-TEST-1", title: "Test issue", issueType: "Task", status: "In Progress", statusCategory: "In Progress", assigneeName: "Fixture", priority: "High", createdAt: retrievedAt, resolvedAt: null, dueDate: null, ageDays: 7, labels: [], sprintName: null, sprintNames: [], blocked: false, sapModuleOrWorkstream: null, implementationOrTestingPhase: null, transportOrRequestId: null, environment: null, sourceRetrievedAt: retrievedAt };
    const sprint: Sprint = { id: "17", jiraSprintId: 17, name: "Sprint 17", startDate: "2026-12-01", endDate: "2026-12-08", state: "closed", boardId: 4, sourceUrl: "https://jira.example.invalid/secure/RapidViewBoard.jspa?sprint=17", retrievedAt };
    const milestone: Milestone = { id: randomUUID(), sourceType: "jira-epic", sourceIdentifier: `SAP-EPIC-${randomUUID()}`, name: "Milestone fixture", targetDate: null, status: "In Progress", progress: null, ragStatus: "Not enough data", sourceUrl: null, completionPercentage: null, retrievedAt };
    const metricTypes = ["completed", "inProgress", "blocked", "carryOver", "velocity", "agingRisk", "dueDateRisk"] as const;
    const metrics = Object.fromEntries(metricTypes.map((type) => [type, { value: null, availability: "unavailable", sourcePeriodStart: "2026-12-01", sourcePeriodEnd: "2026-12-08", sourceContext: "Fixture source period" }]));
    const availability: SectionAvailability[] = [{ section: "milestones", status: "partial", warningCodes: ["MISSING_TARGET"] }];
    await new JiraNormalizationRepository().saveReportInputs({ reportId, issues: [normalizedIssue], sprints: [sprint], milestones: [milestone], metrics, period: { start: "2026-12-01", end: "2026-12-08" }, requestId: "request-fixture", sourceUrl: "https://jira.example.invalid/rest/api/3/search/jql", responseStatus: 200, startedAt: FIXED_TEST_TIME, endedAt: FIXED_TEST_TIME, partial: true, availability });
    expect((await query("SELECT issue_id FROM report_issues WHERE report_id=$1", [reportId])).rowCount).toBe(1);
    expect((await query("SELECT milestone_id,source_status FROM report_milestones WHERE report_id=$1", [reportId])).rows).toMatchObject([{ milestone_id: milestone.id, source_status: "partial" }]);
    expect((await query("SELECT COUNT(*)::int AS count FROM report_kpis WHERE report_id=$1", [reportId])).rows[0].count).toBe(7);
    expect((await query("SELECT request_id,partial,record_count FROM source_snapshots WHERE report_id=$1", [reportId])).rows).toMatchObject([{ request_id: "request-fixture", partial: true, record_count: 1 }]);
    await expect(query("UPDATE reports SET normalized_snapshot=$1 WHERE id=$2", [{ issues: [{ key: "MUTATED" }] }, reportId])).rejects.toThrow("immutable");

    const page = await reports.list(1, 10);
    expect(page.reports.some((report) => report.id === reportId)).toBe(true);
    expect(page.totalItems).toBeGreaterThan(0);

    const reviewed = await reports.updateReview(reportId, "Reviewed", "Looks good");
    expect(reviewed?.reviewState).toBe("Reviewed");
    expect(reviewed?.reviewNotes).toBe("Looks good");
    expect((await reports.list(1, 10, { periodStart: "2026-12-01", periodEnd: "2026-12-08", status: "Reviewed" })).reports.map((report) => report.id)).toContain(reportId);
    expect((await reports.list(1, 10, { status: "Draft" })).reports.map((report) => report.id)).not.toContain(reportId);
    const exported = await new ReportExportService(reports).export(reportId);
    expect(exported?.filename).toBe("jira-weekly-2026-12-01-to-2026-12-08.md");
    if (process.platform !== "win32") expect((await stat(path.join(outputDirectory, exported!.filename)).mode & 0o777)).toBe(0o600);
    await expect(new ReportExportService(reports).export(reportId)).rejects.toHaveProperty("code", "EXPORT_FILE_EXISTS");
    await expect(new ReportExportService(reports).export(reportId, true)).resolves.toMatchObject({ filename: exported?.filename });
    expect(await reports.delete(reportId)).toBe(true);
  });
});
