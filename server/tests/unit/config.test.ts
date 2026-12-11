import { describe, expect, it } from "vitest";
import { EnvironmentValidationError, validateEnvironment } from "../../src/config/env";

const validEnvironment: NodeJS.ProcessEnv = {
  NODE_ENV: "test",
  PORT: "3000",
  DATABASE_URL: "postgresql://test-user:sample-value@localhost:5432/jira_test",
  JIRA_BASE_URL: "https://jira.example.invalid",
  JIRA_EMAIL: "fixture-user",
  JIRA_API_TOKEN: "fixture-only-value",
  REPORT_TIME_ZONE: "Asia/Kolkata",
};

describe("runtime environment validation", () => {
  it("accepts valid non-sensitive settings and keeps Jira credentials grouped", () => {
    const config = validateEnvironment(validEnvironment);

    expect(config.port).toBe(3000);
    expect(config.jiraRequestTimeoutMs).toBe(30_000);
    expect(config.reportTimeZone).toBe("Asia/Kolkata");
    expect(config.jira).toMatchObject({
      baseUrl: "https://jira.example.invalid",
      email: "fixture-user",
      apiToken: "fixture-only-value",
    });
  });

  it("returns a safe warning when unconfigured local Jira access is allowed", () => {
    const config = validateEnvironment({
      DATABASE_URL: "postgresql://localhost/jira_report",
      ALLOW_UNCONFIGURED_JIRA: "true",
    });

    expect(config.jira).toBeNull();
    expect(config.warnings[0]).toContain("Jira credentials are not configured");
  });

  it("reports missing Jira variables by name without including values", () => {
    expect(() => validateEnvironment({
      DATABASE_URL: "postgresql://localhost/jira_report",
      JIRA_EMAIL: "private-fixture-value",
      ALLOW_UNCONFIGURED_JIRA: "false",
    })).toThrowError(EnvironmentValidationError);

    try {
      validateEnvironment({
        DATABASE_URL: "postgresql://localhost/jira_report",
        JIRA_EMAIL: "private-fixture-value",
        ALLOW_UNCONFIGURED_JIRA: "false",
      });
    } catch (error) {
      expect(JSON.stringify(error)).not.toContain("private-fixture-value");
      expect((error as EnvironmentValidationError).issues.map((issue) => issue.field))
        .toContain("JIRA_API_TOKEN");
    }
  });

  it("rejects malformed URLs, time zones, and out-of-range ports", () => {
    expect(() => validateEnvironment({
      ...validEnvironment,
      PORT: "70000",
      JIRA_BASE_URL: "file:///tmp/jira",
      REPORT_TIME_ZONE: "Not/A_Zone",
    })).toThrowError(EnvironmentValidationError);
  });
});
