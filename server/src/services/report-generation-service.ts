import { createHash, randomUUID } from "node:crypto";
import type { GenerateReportRequest } from "@weekly-jira-report/shared";
import type { ReportConfiguration } from "@weekly-jira-report/shared";
import { previousSevenDayPeriod } from "./metricsService";
import { PostgresConfigurationRepository } from "../models/configuration-repository";
import { PostgresGenerationRepository } from "../models/generation-repository";
import { query } from "../models/database";

export class ReportGenerationService {
  constructor(private readonly configurations = new PostgresConfigurationRepository(), private readonly generations = new PostgresGenerationRepository()) {}
  async create(input: GenerateReportRequest, requestId: string) {
    const revision = await this.configurations.getActive();
    if (!revision) throw Object.assign(new Error("Save a valid configuration before generating a report."), { status: 409, code: "CONFIGURATION_REQUIRED" });
    if (input.configurationVersion !== undefined && input.configurationVersion !== revision.revision) throw Object.assign(new Error("Configuration changed; reload it before generating a report."), { status: 409, code: "CONFIGURATION_VERSION_CONFLICT" });
    const configuration = revision.settings as unknown as ReportConfiguration;
    const defaultPeriod = previousSevenDayPeriod(new Date(), configuration.timeZone);
    const periodStart = input.periodStart ?? defaultPeriod.start;
    const periodEnd = input.periodEnd ?? defaultPeriod.end;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(periodStart) || !/^\d{4}-\d{2}-\d{2}$/.test(periodEnd) || periodStart >= periodEnd) throw Object.assign(new Error("Reporting period must be a valid half-open date range."), { status: 422, code: "INVALID_REPORTING_PERIOD" });
    const hash = createHash("sha256").update(JSON.stringify({ periodStart, periodEnd, configurationRevisionId: revision.id })).digest("hex");
    const result = await this.generations.create({ id: randomUUID(), idempotencyKey: input.idempotencyKey, requestHash: hash, configurationRevisionId: revision.id, requestId, idempotencyExpiresAt: new Date(Date.now() + 86_400_000), periodStart, periodEnd });
    if (result.created) void import("./report-worker").then(({ runGeneration }) => runGeneration(result.generation.id, { start: periodStart, end: periodEnd })).catch(() => undefined);
    const report = await query<{ report_id: string | null }>("SELECT report_id FROM report_generations WHERE id = $1", [result.generation.id]);
    return { generation: result.generation, reportId: report.rows[0]?.report_id ?? null, reused: !result.created };
  }
  async get(id: string) {
    const generation = await this.generations.findById(id);
    if (!generation) return null;
    const report = await query<{ report_id: string | null }>("SELECT report_id FROM report_generations WHERE id = $1", [id]);
    return { generation: { id: generation.id, configurationRevisionId: generation.configurationRevisionId, state: generation.state, progress: generation.progress, currentStep: null, cancelRequested: generation.cancellationRequested, attempt: generation.attemptCount, reportId: report.rows[0]?.report_id ?? null, warnings: [], errorCode: generation.errorCode, createdAt: generation.createdAt.toISOString(), updatedAt: generation.updatedAt.toISOString(), completedAt: generation.state === "Completed" ? generation.updatedAt.toISOString() : null }, sourceAvailability: [] };
  }
  async cancel(id: string) { return this.generations.requestCancellation(id); }
}
