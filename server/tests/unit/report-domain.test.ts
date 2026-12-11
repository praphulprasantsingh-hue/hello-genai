import { describe, expect, it } from "vitest";
import type { Milestone, NormalizedIssue, ReportConfiguration, Sprint } from "@weekly-jira-report/shared";
import { calculateMetrics, previousSevenDayPeriod } from "../../src/services/metricsService";
import { calculateRag } from "../../src/services/ragService";
import { buildReportContent, groupIssues } from "../../src/services/reportService";
import { mapJiraEpic, mapJiraIssue, mapJiraIssues, mapJiraSprint } from "../../src/jira/mappers";
import { normalizeJiraData } from "../../src/services/jira-normalization-service";
import { duplicateJiraIssueFixture, emptyJiraIssuePageFixture, FIXED_TEST_TIME, jiraEpicMilestoneFixture, jiraIssuePageFixture, jiraStatusBoundaryFixtures, missingJiraFieldsFixture } from "../fixtures/jira";

const config: ReportConfiguration = { id: "config-fixture", name: "Fixture team", jiraBaseUrl: "https://jira.example.invalid", jiraScope: { projectKeys: ["SAP"], boardIds: [], issueTypes: ["Epic", "Story", "Task", "Bug", "Impediment"], customJql: null }, reportingPeriod: { mode: "previous-seven-days" }, timeZone: "America/New_York", teamRules: { teamName: "Delivery", members: [{ displayName: "Fixture User", includeInWorkload: true }] }, sapFieldMappings: { moduleOrWorkstream: { fieldId: "customfield_10001", expectedType: "string" }, implementationOrTestingPhase: { fieldId: "customfield_10002", expectedType: "string" }, transportOrRequestId: { fieldId: "customfield_10003", expectedType: "string" }, environment: { fieldId: "customfield_10004", expectedType: "string" } }, ragThresholds: { criticalPriorities: ["Highest"], highPriorities: ["High"], dueSoonDays: 3, agingDays: 14 }, outputDirectory: "work/reports/generated", version: 1, active: true, createdAt: "2030-01-01T00:00:00Z", updatedAt: "2030-01-01T00:00:00Z" };
const issue = (key: string, fields: Partial<NormalizedIssue> = {}): NormalizedIssue => ({ id: key, key, url: `https://jira.example.invalid/browse/${key}`, title: "Fixture issue", issueType: "Task", status: "In Progress", statusCategory: "In Progress", assigneeName: "Fixture User", priority: "Medium", createdAt: "2030-11-01T00:00:00.000Z", resolvedAt: null, dueDate: null, ageDays: 10, labels: [], sprintName: null, sprintNames: [], blocked: false, sapModuleOrWorkstream: null, implementationOrTestingPhase: null, transportOrRequestId: null, environment: null, sourceRetrievedAt: "2030-12-08T12:00:00.000Z", ...fields });

describe("report domain calculations", () => {
  it("uses local calendar dates for the previous seven days through a DST boundary", () => {
    expect(previousSevenDayPeriod(new Date("2030-11-04T15:00:00Z"), "America/New_York")).toEqual({ start: "2030-10-28", end: "2030-11-04" });
  });
  it("classifies Done only from Jira category and counts entered Done dates in a half-open interval", () => {
    const items = [issue("A-1", { statusCategory: "Done", resolvedAt: "2030-12-01T00:00:00Z" }), issue("A-2", { statusCategory: "In Progress", resolvedAt: "2030-12-02T00:00:00Z" }), issue("A-3", { statusCategory: "Done", resolvedAt: "2030-12-08T00:00:00Z" })];
    const groups = groupIssues(items, { start: "2030-12-01", end: "2030-12-08" }, config);
    expect(groups.completed.map((item) => item.key)).toEqual(["A-1"]);
  });
  it("deduplicates, filters planned issues, and sorts by due date, priority, and key", () => {
    const planned = [issue("A-4", { dueDate: "2030-12-12", priority: "Low" }), issue("A-2", { dueDate: "2030-12-11", priority: "High" }), issue("A-1", { dueDate: "2030-12-11", priority: "High" }), issue("A-1")];
    expect(groupIssues(planned, { start: "2030-12-01", end: "2030-12-08" }, config).planned.map((item) => item.key)).toEqual(["A-1", "A-2", "A-4"]);
  });
  it("applies RAG precedence Red then Amber and avoids guessing when required data is missing", () => {
    const overdueBlocker = issue("A-9", { blocked: true, priority: "Highest", dueDate: "2030-12-07" });
    expect(calculateRag([overdueBlocker], [], config, "2030-12-08")).toBe("Red");
    expect(calculateRag([issue("A-8", { dueDate: "2030-12-09" })], [], config, "2030-12-08")).toBe("Amber");
    const incomplete: Milestone = { id: "m1", sourceType: "jira-epic", sourceIdentifier: "EPIC-1", name: "Milestone", targetDate: null, status: null, progress: null, ragStatus: "Not enough data", sourceUrl: null, completionPercentage: null, retrievedAt: "2030-12-08T00:00:00Z" };
    expect(calculateRag([issue("A-10")], [incomplete], config, "2030-12-08")).toBe("Not enough data");
  });
  it("keeps unavailable KPI values null and records source context", () => {
    const emptyIssues = mapJiraIssues(emptyJiraIssuePageFixture.issues, config.jiraBaseUrl, config, FIXED_TEST_TIME);
    const metrics = calculateMetrics(emptyIssues, [], { start: "2030-12-01", end: "2030-12-08" }, config, new Date("2030-12-08T00:00:00Z"));
    expect(metrics.velocity.value).toBeNull();
    expect(metrics.velocity.availability).toBe("unavailable");
    expect(metrics.completed).toMatchObject({ value: null, availability: "unavailable", sourcePeriodStart: "2030-12-01", sourcePeriodEnd: "2030-12-08" });
  });
  it("renders all ordered sections, required metadata, safe links, missing labels, and escaped Jira text", () => {
    const malicious = issue("A-1", { title: "bad | title [x](javascript:alert(1))", assigneeName: null, sapModuleOrWorkstream: null });
    const sprint: Sprint = { id: "17", jiraSprintId: 17, name: "Sprint A", startDate: "2030-12-01", endDate: "2030-12-08", state: "closed", boardId: 1, sourceUrl: "https://jira.example.invalid/sprint/17", retrievedAt: "2030-12-08T00:00:00Z" };
    const built = buildReportContent({ issues: [malicious], sprints: [sprint], milestones: [], configuration: config, period: { start: "2030-12-01", end: "2030-12-08" }, generatedAt: new Date("2030-12-08T12:00:00Z") });
    const headings = ["Executive Summary", "RAG and KPI Summary", "Completed This Week", "Work in Progress", "Planned Next Week", "Risks and Issues", "Blockers and Dependencies", "Milestones", "Team Workload", "Data Quality / Exceptions"];
    expect(headings.map((heading) => built.markdown.indexOf(`## ${heading}`))).toEqual([...headings].map((_, index, arr) => index === 0 ? built.markdown.indexOf(`## ${arr[index]}`) : built.markdown.indexOf(`## ${arr[index]}`)).sort((a,b)=>a-b));
    expect(built.markdown).toContain("**Reporting period:** 2030-12-01 to 2030-12-08");
    expect(built.markdown).toContain("Unassigned");
    expect(built.markdown).toContain("Not set");
    expect(built.markdown).toContain("bad \\| title \\[x\\]");
    expect(built.exceptions).toHaveLength(1);
  });
});

describe("Jira normalization", () => {
  it("maps status categories, direct links, display names only, and deduplicates by key", () => {
    const first = mapJiraIssue(jiraIssuePageFixture.issues[0], "https://jira.example.invalid", config, new Date("2030-12-08T12:00:00Z"));
    expect(first.statusCategory).toBe("In Progress");
    expect(first.url).toBe("https://jira.example.invalid/browse/SAP-101");
    expect(first.assigneeName).toBe("Fixture User");
    const duplicated = mapJiraIssues([...duplicateJiraIssueFixture], "https://jira.example.invalid", config);
    expect(duplicated).toHaveLength(1);
  });
  it("maps Jira status boundaries, sprint references, and epic milestones", () => {
    expect(jiraStatusBoundaryFixtures.map((item) => mapJiraIssue(item, "https://jira.example.invalid").statusCategory)).toEqual(["To Do", "In Progress", "Done"]);
    expect(mapJiraSprint({ id: 17, name: "Sprint 17", state: "future", startDate: "2030-12-15" }, 4, "https://jira.example.invalid").sourceUrl).toContain("sprint=17");
    const mappedEpic = mapJiraEpic(jiraEpicMilestoneFixture, "https://jira.example.invalid");
    expect(mappedEpic).toMatchObject({ sourceType: "jira-epic", sourceIdentifier: "SAP-EPIC-1", completionPercentage: 60 });
    expect(mappedEpic.id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-5[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
    expect(mapJiraEpic(jiraEpicMilestoneFixture, "https://jira.example.invalid").id).toBe(mappedEpic.id);
  });
  it("captures data-quality gaps, partial enrichment, and team workload filtering", () => {
    const normalized = normalizeJiraData({ rawIssues: [jiraIssuePageFixture.issues[0], missingJiraFieldsFixture], rawSprints: [], baseUrl: config.jiraBaseUrl, configuration: config, retrievedAt: new Date("2030-12-08T12:00:00Z"), optionalSourcesPartial: true });
    expect(normalized.issues).toHaveLength(2);
    expect(normalized.workloadIssues.map((item) => item.key)).toEqual(["SAP-101", "SAP-102"]);
    expect(normalized.exceptions.some((item) => item.fieldName === "assignee")).toBe(true);
    expect(normalized.exceptions.some((item) => item.type === "partial-response")).toBe(true);
    expect(normalized.sourceState).toBe("partial");
  });
});
