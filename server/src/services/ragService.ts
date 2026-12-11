import type { NormalizedIssue, ReportConfiguration, ReportRag, Milestone } from "@weekly-jira-report/shared";

export function calculateRag(issues: NormalizedIssue[], milestones: Milestone[], configuration: ReportConfiguration, today = new Date().toISOString().slice(0, 10)): ReportRag {
  if (issues.length === 0) return "Not enough data";
  if (issues.some((issue) => issue.statusCategory === "Unknown") || milestones.some((milestone) => milestone.targetDate === null || milestone.completionPercentage === null)) return "Not enough data";
  const thresholds = configuration.ragThresholds;
  const red = issues.some((issue) => issue.blocked === true && [...thresholds.criticalPriorities, ...thresholds.highPriorities].includes(issue.priority ?? "") && Boolean(issue.dueDate && issue.dueDate < today))
    || milestones.some((milestone) => Boolean(milestone.targetDate && milestone.targetDate < today && milestone.completionPercentage !== 100));
  if (red) return "Red";
  const dueSoonEnd = new Date(`${today}T00:00:00Z`); dueSoonEnd.setUTCDate(dueSoonEnd.getUTCDate() + thresholds.dueSoonDays);
  const amber = issues.some((issue) => Boolean(issue.dueDate && issue.dueDate >= today && issue.dueDate <= dueSoonEnd.toISOString().slice(0, 10)) || (issue.ageDays ?? -1) > thresholds.agingDays);
  return amber ? "Amber" : "Green";
}
