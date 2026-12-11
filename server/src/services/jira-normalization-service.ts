import type { DataQualityException, Milestone, NormalizedIssue, ReportConfiguration, Sprint } from "@weekly-jira-report/shared";
import { mapJiraEpic, mapJiraIssues, mapJiraSprint } from "../jira/mappers";

export interface JiraNormalizationResult {
  issues: NormalizedIssue[];
  sprints: Sprint[];
  milestones: Milestone[];
  workloadIssues: NormalizedIssue[];
  exceptions: Array<Omit<DataQualityException, "id">>;
  sourceState: "complete" | "partial" | "unavailable" | "no-data";
}

export function normalizeJiraData(input: {
  rawIssues: unknown[];
  rawSprints?: Array<{ boardId: number; sprint: unknown }>;
  baseUrl: string;
  configuration: ReportConfiguration;
  retrievedAt?: Date;
  optionalSourcesPartial?: boolean;
}): JiraNormalizationResult {
  const retrievedAt = input.retrievedAt ?? new Date();
  const issues = mapJiraIssues(input.rawIssues, input.baseUrl, input.configuration, retrievedAt);
  const sprints = (input.rawSprints ?? []).map(({ boardId, sprint }) => mapJiraSprint(sprint, boardId, input.baseUrl, retrievedAt.toISOString()));
  const milestones = input.rawIssues.filter((raw) => {
    const issue = raw as { fields?: { issuetype?: { name?: string } } };
    return issue.fields?.issuetype?.name?.toLowerCase() === "epic";
  }).map((raw) => mapJiraEpic(raw, input.baseUrl, retrievedAt.toISOString()));
  const workloadNames = new Set(input.configuration.teamRules.members.filter((member) => member.includeInWorkload).map((member) => member.displayName));
  const workloadIssues = issues.filter((issue) => issue.assigneeName === null || workloadNames.has(issue.assigneeName));
  const exceptions: Array<Omit<DataQualityException, "id">> = [];
  for (const issue of issues) {
    if (!issue.assigneeName) exceptions.push(exception(retrievedAt, issue, "Team Workload", "assignee", "info", `Assignee is not set for ${issue.key}.`));
    if (issue.statusCategory === "Unknown") exceptions.push(exception(retrievedAt, issue, "Issue status", "statusCategory", "warning", `Status category is unavailable for ${issue.key}.`));
    for (const [fieldName, value] of [["SAP module/workstream", issue.sapModuleOrWorkstream], ["implementation/testing phase", issue.implementationOrTestingPhase], ["transport/request ID", issue.transportOrRequestId], ["environment", issue.environment]] as const) {
      if (value === null) exceptions.push(exception(retrievedAt, issue, "Issue details", fieldName, "info", `${fieldName} is not set for ${issue.key}.`));
    }
  }
  if (input.optionalSourcesPartial) exceptions.push({ reportId: "", type: "partial-response", affectedSection: "Planned Next Week", sourceType: "jira-board", sourceIdentifier: null, fieldName: null, message: "Sprint enrichment was unavailable for one or more configured Jira boards.", severity: "warning", resolutionStatus: "open", detectedAt: retrievedAt.toISOString(), resolvedAt: null });
  return { issues, sprints, milestones, workloadIssues, exceptions, sourceState: input.optionalSourcesPartial ? "partial" : issues.length ? "complete" : "no-data" };
}

function exception(time: Date, issue: NormalizedIssue, section: string, field: string, severity: DataQualityException["severity"], message: string): Omit<DataQualityException, "id"> {
  return { reportId: "", type: "missing-field", affectedSection: section, sourceType: "jira-issue", sourceIdentifier: issue.key, fieldName: field, message, severity, resolutionStatus: "open", detectedAt: time.toISOString(), resolvedAt: null };
}
