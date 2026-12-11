import { describe, expect, it } from "vitest";
import type { ReportConfiguration, NormalizedIssue } from "@weekly-jira-report/shared";
import { buildReportContent } from "../../src/services/reportService";

const configuration: ReportConfiguration = {
  id: "output-test", name: "SAP Delivery", jiraBaseUrl: "https://jira.example.invalid",
  jiraScope: { projectKeys: ["SAP"], boardIds: [], issueTypes: ["Task"], customJql: null },
  reportingPeriod: { mode: "previous-seven-days" }, timeZone: "UTC",
  teamRules: { teamName: "Brownfield", members: [] },
  sapFieldMappings: {
    moduleOrWorkstream: { fieldId: "customfield_10001", expectedType: "string" },
    implementationOrTestingPhase: { fieldId: "customfield_10002", expectedType: "string" },
    transportOrRequestId: { fieldId: "customfield_10003", expectedType: "string" },
    environment: { fieldId: "customfield_10004", expectedType: "string" },
  }, ragThresholds: { criticalPriorities: ["Highest"], highPriorities: ["High"], dueSoonDays: 3, agingDays: 14 },
  outputDirectory: "work/reports/generated", version: 7, active: true,
  createdAt: "2030-01-01T00:00:00Z", updatedAt: "2030-01-01T00:00:00Z",
};
const issue: NormalizedIssue = {
  id: "sap-1", key: "SAP-1", url: "https://jira.example.invalid/browse/SAP-1", title: "Transport | plan [review]",
  issueType: "Task", status: "In Progress", statusCategory: "In Progress", assigneeName: null, priority: null,
  createdAt: null, resolvedAt: null, dueDate: null, ageDays: null, labels: [], sprintName: null, sprintNames: [],
  blocked: false, sapModuleOrWorkstream: null, implementationOrTestingPhase: null, transportOrRequestId: null,
  environment: null, sourceRetrievedAt: "2030-12-08T12:00:00.000Z",
};

describe("report output acceptance", () => {
  it("renders sections in specification order, metadata, source links, and missing-data labels", () => {
    const output = buildReportContent({ issues: [issue], sprints: [], milestones: [], configuration, period: { start: "2030-12-01", end: "2030-12-08" }, generatedAt: new Date("2030-12-08T12:00:00.000Z") });
    const expectedSections = ["Executive Summary", "RAG and KPI Summary", "Completed This Week", "Work in Progress", "Planned Next Week", "Risks and Issues", "Blockers and Dependencies", "Milestones", "Team Workload", "Data Quality / Exceptions"];
    const offsets = expectedSections.map((section) => output.markdown.indexOf(`## ${section}`));
    expect(offsets.every((offset) => offset >= 0)).toBe(true);
    expect(offsets).toEqual([...offsets].sort((a, b) => a - b));
    expect(output.markdown).toContain("**Reporting period:** 2030-12-01 to 2030-12-08");
    expect(output.markdown).toContain("**Team:** Brownfield");
    expect(output.markdown).toContain("https://jira.example.invalid/browse/SAP-1");
    expect(output.markdown).toContain("Unassigned");
    expect(output.markdown).toContain("Not set");
    expect(output.markdown).toContain("Transport \\| plan \\[review\\]");
    expect(output.markdown).not.toContain("javascript:");
  });

  it("produces identical Markdown for identical source data and configuration", () => {
    const input = { issues: [issue], sprints: [], milestones: [], configuration, period: { start: "2030-12-01", end: "2030-12-08" }, generatedAt: new Date("2030-12-08T12:00:00.000Z") };
    expect(buildReportContent(input).markdown).toBe(buildReportContent(input).markdown);
  });
});
