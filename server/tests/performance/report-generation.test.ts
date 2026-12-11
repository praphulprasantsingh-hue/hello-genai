import { describe, expect, it } from "vitest";
import type { ReportConfiguration } from "@weekly-jira-report/shared";
import { JiraRestClient } from "../../src/jira/jira-client";
import { mapJiraIssues } from "../../src/jira/mappers";
import { buildReportContent } from "../../src/services/reportService";

const config: ReportConfiguration = { id: "perf-fixture", name: "Performance", jiraBaseUrl: "https://jira.example.invalid", jiraScope: { projectKeys: ["PERF"], boardIds: [], issueTypes: ["Task", "Bug"], customJql: null }, reportingPeriod: { mode: "previous-seven-days" }, timeZone: "UTC", teamRules: { teamName: "Performance fixture", members: [] }, sapFieldMappings: { moduleOrWorkstream: { fieldId: "customfield_1", expectedType: "string" }, implementationOrTestingPhase: { fieldId: "customfield_2", expectedType: "string" }, transportOrRequestId: { fieldId: "customfield_3", expectedType: "string" }, environment: { fieldId: "customfield_4", expectedType: "string" } }, ragThresholds: { criticalPriorities: ["Highest"], highPriorities: ["High"], dueSoonDays: 3, agingDays: 14 }, outputDirectory: "work/reports/generated", version: 1, active: true, createdAt: "2030-12-01T00:00:00Z", updatedAt: "2030-12-01T00:00:00Z" };

describe("2,000 issue report-generation benchmark", () => {
  it("finishes within time, request, memory, and output limits", async () => {
    const sourceIssues = Array.from({ length: 2_000 }, (_, index) => ({ id: String(index + 1), key: `PERF-${String(index + 1).padStart(4, "0")}`, fields: { summary: `Fixture delivery issue ${index + 1}`, issuetype: { name: index % 8 === 0 ? "Bug" : "Task" }, status: { name: index % 3 ? "In Progress" : "Done", statusCategory: { name: index % 3 ? "In Progress" : "Done" } }, assignee: { displayName: `Fixture Person ${index % 40}` }, priority: { name: index % 5 ? "Medium" : "High" }, created: "2030-11-01T00:00:00Z", resolutiondate: index % 3 ? null : "2030-12-03T00:00:00Z", duedate: index % 9 ? null : "2030-12-10", labels: [], sprint: [] } }));
    let requestCount = 0;
    const fetcher: typeof fetch = async (_input, init) => {
      requestCount += 1;
      const body = JSON.parse(String(init?.body)) as { nextPageToken?: string };
      const page = body.nextPageToken ? Number(body.nextPageToken) : 0;
      const issues = sourceIssues.slice(page * 100, (page + 1) * 100);
      const nextPageToken = page < 19 ? String(page + 1) : undefined;
      return new Response(JSON.stringify({ issues, nextPageToken, isLast: page === 19 }), { status: 200 });
    };
    const start = performance.now(); const heapStart = process.memoryUsage().heapUsed;
    const fetched = await new JiraRestClient(config.jiraBaseUrl, { email: "fixture", apiToken: "fixture" }, 30_000, fetcher).searchAllIssues<Record<string, unknown>>("project = PERF", ["summary", "status"], "perf-run");
    const issues = mapJiraIssues(fetched.issues, config.jiraBaseUrl, config, new Date("2030-12-08T12:00:00Z"));
    const report = buildReportContent({ issues, sprints: [], milestones: [], configuration: config, period: { start: "2030-12-01", end: "2030-12-08" }, generatedAt: new Date("2030-12-08T12:00:00Z") });
    const elapsed = performance.now() - start; const heapDelta = process.memoryUsage().heapUsed - heapStart; const outputBytes = Buffer.byteLength(report.markdown, "utf8");
    expect(issues).toHaveLength(2_000);
    expect(requestCount).toBeLessThanOrEqual(25);
    expect(elapsed).toBeLessThan(60_000);
    expect(heapDelta).toBeLessThan(512 * 1024 * 1024);
    expect(outputBytes).toBeLessThan(10 * 1024 * 1024);
  }, 60_000);
});
