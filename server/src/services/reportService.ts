import type { DataQualityException, NormalizedIssue, ReportConfiguration, ReportRag, SectionAvailability, Sprint, Milestone } from "@weekly-jira-report/shared";
import { calculateMetrics } from "./metricsService";
import { calculateRag } from "./ragService";
import { renderMarkdown } from "../renderers/markdownRenderer";

export interface GroupedIssues { completed: NormalizedIssue[]; inProgress: NormalizedIssue[]; planned: NormalizedIssue[]; risks: NormalizedIssue[]; blockers: NormalizedIssue[]; workload: Array<{ assigneeName: string; issueCount: number }> }
const priorityScore = (value: string | null) => ({ Highest: 0, Critical: 0, High: 1, Medium: 2, Low: 3, Lowest: 4 }[value ?? ""] ?? 5);
const dueSort = (a: NormalizedIssue, b: NormalizedIssue) => (a.dueDate ?? "9999").localeCompare(b.dueDate ?? "9999") || priorityScore(a.priority) - priorityScore(b.priority) || a.key.localeCompare(b.key, "en", { numeric: true });

export function groupIssues(issues: NormalizedIssue[], period: { start: string; end: string }, configuration: ReportConfiguration, sprints: Sprint[] = []): GroupedIssues {
  const byKey = new Map<string, NormalizedIssue>();
  for (const issue of issues) if (!byKey.has(issue.key)) byKey.set(issue.key, issue);
  const unique = [...byKey.values()];
  const completed = unique.filter((issue) => issue.statusCategory === "Done" && issue.resolvedAt && issue.resolvedAt >= period.start && issue.resolvedAt < period.end).sort(dueSort);
  const inProgress = unique.filter((issue) => issue.statusCategory === "In Progress").sort(dueSort);
  const upcomingSprints = new Set([...sprints.filter((sprint) => sprint.state === "future").reduce((selected, sprint) => { const prior = selected.get(sprint.boardId); if (!prior || (sprint.startDate ?? "").localeCompare(prior.startDate ?? "") < 0) selected.set(sprint.boardId, sprint); return selected; }, new Map<number, Sprint>()).values()].map((sprint) => sprint.name));
  const planned = unique.filter((issue) => Boolean(issue.dueDate && issue.dueDate >= period.end && issue.dueDate < shift(period.end, 7)) || (issue.sprintNames ?? [issue.sprintName]).some((name) => name && upcomingSprints.has(name))).sort(dueSort);
  const risks = unique.filter((issue) => issue.issueType?.toLowerCase() === "impediment" || issue.blocked || issue.labels.some((label) => /risk|block/i.test(label))).sort(dueSort);
  const blockers = unique.filter((issue) => issue.blocked === true || issue.issueType?.toLowerCase() === "impediment").sort(dueSort);
  const counts = new Map<string, number>();
  for (const issue of unique) { const name = issue.assigneeName ?? "Unassigned"; counts.set(name, (counts.get(name) ?? 0) + 1); }
  const workload = [...counts].filter(([name]) => name === "Unassigned" || configuration.teamRules.members.some((member) => member.displayName === name && member.includeInWorkload)).map(([assigneeName, issueCount]) => ({ assigneeName, issueCount })).sort((a, b) => a.assigneeName.localeCompare(b.assigneeName));
  return { completed, inProgress, planned, risks, blockers, workload };
}

export function buildReportContent(input: { issues: NormalizedIssue[]; sprints: Sprint[]; milestones: Milestone[]; configuration: ReportConfiguration; period: { start: string; end: string }; generatedAt?: Date; warnings?: string[]; unavailableSections?: string[]; partialSections?: string[]; providedExceptions?: Array<Omit<DataQualityException, "id">> }): { groups: GroupedIssues; metrics: ReturnType<typeof calculateMetrics>; rag: ReportRag; exceptions: Array<Omit<DataQualityException, "id">>; availability: SectionAvailability[]; markdown: string } {
  const groups = groupIssues(input.issues, input.period, input.configuration, input.sprints);
  const metrics = calculateMetrics(input.issues, input.sprints, input.period, input.configuration, input.generatedAt);
  const rag = calculateRag(input.issues, input.milestones, input.configuration, input.generatedAt?.toISOString().slice(0, 10));
  const exceptions: Array<Omit<DataQualityException, "id">> = input.providedExceptions ? [...input.providedExceptions] : input.issues.flatMap((issue) => [
    ...(!issue.assigneeName ? [{ reportId: "", type: "missing-field" as const, affectedSection: "Team Workload", sourceType: "jira-issue", sourceIdentifier: issue.key, fieldName: "assignee", message: `Assignee is not set for ${issue.key}.`, severity: "info" as const, resolutionStatus: "open" as const, detectedAt: input.generatedAt?.toISOString() ?? new Date().toISOString(), resolvedAt: null }] : []),
    ...(issue.statusCategory === "Unknown" ? [{ reportId: "", type: "missing-field" as const, affectedSection: "Issue status", sourceType: "jira-issue", sourceIdentifier: issue.key, fieldName: "statusCategory", message: `Status category is unavailable for ${issue.key}.`, severity: "warning" as const, resolutionStatus: "open" as const, detectedAt: input.generatedAt?.toISOString() ?? new Date().toISOString(), resolvedAt: null }] : []),
  ]);
  if (!input.providedExceptions) for (const warning of input.warnings ?? []) exceptions.push({ reportId: "", type: "partial-response", affectedSection: "Planned Next Week", sourceType: "jira-sprint", sourceIdentifier: null, fieldName: null, message: warning, severity: "warning", resolutionStatus: "open", detectedAt: input.generatedAt?.toISOString() ?? new Date().toISOString(), resolvedAt: null });
  const emptySections = new Set([...(groups.completed.length ? [] : ["completed"]), ...(groups.inProgress.length ? [] : ["inProgress"]), ...(groups.planned.length ? [] : ["planned"]), ...(groups.risks.length ? [] : ["risks"]), ...(groups.blockers.length ? [] : ["blockers"]), ...(input.milestones.length ? [] : ["milestones"]), ...(groups.workload.length ? [] : ["workload"]), ...(exceptions.length ? [] : ["exceptions"])]);
  const sections = ["completed", "inProgress", "planned", "risks", "blockers", "milestones", "workload", "exceptions"];
  const availability = sections.map((section) => ({ section, status: (input.unavailableSections?.includes(section) ? "unavailable" : input.partialSections?.includes(section) ? "partial" : emptySections.has(section) ? "no-data" : "complete") as SectionAvailability["status"], warningCodes: input.warnings?.length && ["planned", "carryOver"].includes(section) ? ["SOURCE_PARTIAL"] : [] }));
  return { groups, metrics, rag, exceptions, availability, markdown: renderMarkdown({ ...input, groups, metrics, rag, exceptions, availability }) };
}

function shift(date: string, days: number): string { const result = new Date(`${date}T00:00:00Z`); result.setUTCDate(result.getUTCDate() + days); return result.toISOString().slice(0, 10); }
