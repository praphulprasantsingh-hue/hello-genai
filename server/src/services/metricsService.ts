import type { NormalizedIssue, ReportConfiguration, Sprint } from "@weekly-jira-report/shared";

export interface MetricResult { value: number | null; availability: "available" | "unavailable" | "partial"; sourcePeriodStart: string | null; sourcePeriodEnd: string | null; sourceContext: string }

export function previousSevenDayPeriod(now: Date, timeZone: string): { start: string; end: string } {
  const parts = new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).formatToParts(now);
  const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));
  const end = new Date(Date.UTC(Number(values.year), Number(values.month) - 1, Number(values.day)));
  const start = new Date(end.getTime() - 7 * 86_400_000);
  return { start: start.toISOString().slice(0, 10), end: end.toISOString().slice(0, 10) };
}

export function calculateMetrics(issues: NormalizedIssue[], sprints: Sprint[], period: { start: string; end: string }, configuration: ReportConfiguration, now = new Date()): Record<string, MetricResult> {
  const between = (date: string | null) => Boolean(date && date >= period.start && date < period.end);
  const complete = (value: number, context: string): MetricResult => ({ value, availability: "available", sourcePeriodStart: period.start, sourcePeriodEnd: period.end, sourceContext: context });
  if (issues.length === 0) {
    const noData = (name: string): MetricResult => ({ value: null, availability: "unavailable", sourcePeriodStart: period.start, sourcePeriodEnd: period.end, sourceContext: `No matching Jira issues; ${name} was not calculated.` });
    return { completed: noData("completed count"), inProgress: noData("in-progress count"), blocked: noData("blocked count"), carryOver: noData("carry-over"), velocity: noData("velocity"), agingRisk: noData("aging risk"), dueDateRisk: noData("due-date risk") };
  }
  const done = issues.filter((issue) => issue.statusCategory === "Done" && between(issue.resolvedAt));
  const active = issues.filter((issue) => issue.statusCategory === "In Progress");
  const blockers = issues.filter((issue) => issue.blocked === true || issue.issueType?.toLowerCase() === "impediment");
  const activeSprint = sprints.filter((sprint) => sprint.state === "active").sort((a, b) => (a.startDate ?? "").localeCompare(b.startDate ?? ""))[0];
  const closedSprint = sprints.filter((sprint) => sprint.state === "closed").sort((a, b) => (b.endDate ?? "").localeCompare(a.endDate ?? ""))[0];
  const agingDays = configuration.ragThresholds.agingDays;
  const dueRisk = issues.filter((issue) => issue.dueDate && issue.dueDate >= now.toISOString().slice(0, 10) && issue.dueDate <= new Date(now.getTime() + 7 * 86_400_000).toISOString().slice(0, 10));
  return {
    completed: complete(done.length, `Done during ${period.start} to ${period.end}; end exclusive`),
    inProgress: complete(active.length, "Current Jira In Progress status category"),
    blocked: complete(blockers.length, "Impediments and Jira blocker flags/links"),
    carryOver: closedSprint && activeSprint && activeSprint.startDate ? complete(issues.filter((issue) => (issue.sprintNames ?? [issue.sprintName]).includes(closedSprint.name) && (issue.statusCategory !== "Done" || !issue.resolvedAt || issue.resolvedAt >= activeSprint.startDate!)).length, `${closedSprint.name} to ${activeSprint.name}; unfinished at next sprint start`) : { value: null, availability: "unavailable", sourcePeriodStart: null, sourcePeriodEnd: null, sourceContext: "A closed sprint and a subsequent sprint with a start date are required." },
    velocity: closedSprint?.startDate && closedSprint.endDate ? complete(issues.filter((issue) => (issue.sprintNames ?? [issue.sprintName]).includes(closedSprint.name) && issue.statusCategory === "Done" && betweenSprint(issue.resolvedAt, closedSprint.startDate!, closedSprint.endDate!)).length, `${closedSprint.name}; issues entering Done during sprint`) : { value: null, availability: "unavailable", sourcePeriodStart: closedSprint?.startDate ?? null, sourcePeriodEnd: closedSprint?.endDate ?? null, sourceContext: "Selected sprint start and end dates are required." },
    agingRisk: complete(active.filter((issue) => (issue.ageDays ?? -1) > agingDays).length, `In-progress issue age over ${agingDays} days`),
    dueDateRisk: complete(dueRisk.length, "Issues due within the next seven calendar days"),
  };
}

function betweenSprint(date: string | null, start: string, end: string): boolean { return Boolean(date && date >= start && date < end); }
