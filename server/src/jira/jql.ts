import type { ReportConfiguration } from "@weekly-jira-report/shared";

const quote = (value: string): string => `"${value.replace(/\\/g, "\\\\").replace(/"/g, "\\\"")}"`;

export function buildScopedJql(configuration: Pick<ReportConfiguration, "jiraScope">): string {
  const projects = configuration.jiraScope.projectKeys.map((key) => `project = ${quote(key)}`).join(" OR ");
  const clauses = [`(${projects})`];
  if (configuration.jiraScope.issueTypes.length) clauses.push(`(${configuration.jiraScope.issueTypes.map((type) => `issuetype = ${quote(type)}`).join(" OR ")})`);
  if (configuration.jiraScope.customJql?.trim()) clauses.push(`(${configuration.jiraScope.customJql.trim()})`);
  return clauses.join(" AND ");
}
