import { z } from "zod";
import type { ReportConfiguration, ConfigurationValidationResult } from "@weekly-jira-report/shared";
import { ConfigurationConflictError, PostgresConfigurationRepository, type ConfigurationRevision } from "../models/configuration-repository";

const mapping = z.object({ fieldId: z.string().regex(/^(customfield_\d+|[a-zA-Z][\w.]*)$/, "Use a Jira field ID, such as customfield_10001."), expectedType: z.enum(["string", "number", "date", "user", "option", "labels", "sprint"]) });
export const configurationSchema = z.object({
  name: z.string().trim().min(1).max(120),
  jiraBaseUrl: z.string().url().refine((value) => ["http:", "https:"].includes(new URL(value).protocol), "Jira URL must use HTTP or HTTPS."),
  jiraScope: z.object({ projectKeys: z.array(z.string().regex(/^[A-Z][A-Z0-9_]*$/)).min(1), boardIds: z.array(z.number().int().positive()), issueTypes: z.array(z.string().trim().min(1)).min(1), customJql: z.string().max(4000).nullable() }),
  reportingPeriod: z.object({ mode: z.enum(["previous-seven-days", "custom"]), start: z.string().optional(), end: z.string().optional() }).refine((period) => period.mode !== "custom" || (period.start && period.end && period.start < period.end), "A custom period needs an ordered start and end date."),
  timeZone: z.string().refine((value) => { try { new Intl.DateTimeFormat("en", { timeZone: value }); return true; } catch { return false; } }, "Use a valid IANA time zone."),
  teamRules: z.object({ teamName: z.string().trim().min(1), members: z.array(z.object({ displayName: z.string().trim().min(1), includeInWorkload: z.boolean() })) }),
  sapFieldMappings: z.object({ moduleOrWorkstream: mapping, implementationOrTestingPhase: mapping, transportOrRequestId: mapping, environment: mapping }),
  ragThresholds: z.object({ criticalPriorities: z.array(z.string()), highPriorities: z.array(z.string()), dueSoonDays: z.number().int().min(0).max(30), agingDays: z.number().int().min(1).max(365) }),
  outputDirectory: z.string().trim().min(1).max(1000),
}).strict();

export class ConfigurationValidationError extends Error {
  readonly status = 422;
  readonly code = "CONFIGURATION_INVALID";
  constructor(readonly errors: ConfigurationValidationResult["errors"]) { super("Configuration validation failed."); this.name = "ConfigurationValidationError"; }
}

export class ConfigurationService {
  constructor(private readonly repository = new PostgresConfigurationRepository()) {}
  async get(): Promise<ConfigurationRevision | null> { return this.repository.getActive(); }
  validate(input: unknown): ReportConfiguration {
    const result = configurationSchema.safeParse(input);
    if (!result.success) throw new ConfigurationValidationError(result.error.issues.map((issue) => ({ field: issue.path.map(String).join("."), code: "INVALID_FIELD", message: issue.message })));
    return result.data as ReportConfiguration;
  }
  async save(input: unknown, expectedVersion?: number): Promise<ConfigurationRevision> {
    const configuration = this.validate(input);
    const settings = { ...configuration } as unknown as Record<string, unknown>;
    if (expectedVersion === undefined) {
      const current = await this.repository.getActive();
      if (current) throw Object.assign(new Error("Configuration version is required when updating an existing configuration."), { status: 428, code: "CONFIGURATION_VERSION_REQUIRED" });
      return this.repository.createInitial(settings);
    }
    try { return await this.repository.update(expectedVersion, settings); }
    catch (error) { if (error instanceof ConfigurationConflictError) throw error; throw error; }
  }
}
