import { readFile, readdir } from "node:fs/promises";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { formatLogRecord } from "../../src/utils/logger";
import { mapJiraIssue } from "../../src/jira/mappers";
import { jiraIssuePageFixture } from "../fixtures/jira";

describe("backend test fixtures", () => {
  it("contain no credentials, authorization headers, or live environment tokens", async () => {
    const fixtureDirectory = path.resolve(__dirname, "../fixtures");
    const files = await readdir(fixtureDirectory);
    const contents = await Promise.all(files.map((file) =>
      readFile(path.join(fixtureDirectory, file), "utf8"),
    ));
    const allFixtures = contents.join("\n");

    expect(allFixtures).not.toMatch(/Authorization\s*:\s*(?:Basic|Bearer)\s+\S+/i);
    expect(allFixtures).not.toMatch(/JIRA_API_TOKEN\s*=\s*[^\s#]+/i);
    expect(allFixtures).not.toMatch(/apiToken\s*:\s*["'][^"']+["']/i);
    if (process.env.JIRA_API_TOKEN) {
      expect(allFixtures).not.toContain(process.env.JIRA_API_TOKEN);
    }
  });
});

describe("secret and personal data handling", () => {
  it("redacts authorization headers, tokens, passwords, and email fields from logs", () => {
    const line = formatLogRecord("info", "request completed", { authorization: "Bearer sample-secret", token: "sample-token", email: "user@example.invalid", statusCode: 401 });
    expect(line).not.toContain("sample-secret");
    expect(line).not.toContain("sample-token");
    expect(line).not.toContain("user@example.invalid");
    expect(line).toContain("[REDACTED]");
  });

  it("does not copy Jira account IDs or email addresses into normalized issue reports", () => {
    const source = structuredClone(jiraIssuePageFixture.issues[0]) as Record<string, unknown>;
    const fields = source.fields as Record<string, unknown>;
    fields.assignee = { displayName: "Safe Display Name", accountId: "account-fixture-123", emailAddress: "private@example.invalid" };
    const normalized = mapJiraIssue(source, "https://jira.example.invalid");
    const serialized = JSON.stringify(normalized);
    expect(normalized.assigneeName).toBe("Safe Display Name");
    expect(serialized).not.toContain("account-fixture-123");
    expect(serialized).not.toContain("private@example.invalid");
  });

  it("keeps credential and authorization header columns out of SQL migrations", async () => {
    const migrationDirectory = path.resolve(__dirname, "../../migrations");
    const files = await readdir(migrationDirectory);
    const migrations = await Promise.all(files.filter((file) => file.endsWith(".sql")).map((file) => readFile(path.join(migrationDirectory, file), "utf8")));
    const schema = migrations.join("\n");
    expect(schema).not.toMatch(/authorization[_ ]header\s+(?:TEXT|VARCHAR|JSONB)/i);
    expect(schema).not.toMatch(/(?:jira_)?api[_ ]?token\s+(?:TEXT|VARCHAR|JSONB)/i);
    expect(schema).not.toMatch(/password\s+(?:TEXT|VARCHAR|JSONB)/i);
  });
});
