import { randomUUID } from "node:crypto";
import type { ReportConfiguration, ConfigurationValidationResult } from "@weekly-jira-report/shared";
import { JiraApiError, JiraRestClient, mapWithConcurrency } from "./jira-client";
import { buildScopedJql } from "./jql";

interface JiraField { id: string; name: string; schema?: { type?: string; custom?: string } }

export async function validateJiraConfiguration(configuration: ReportConfiguration, credentials: { email: string; apiToken: string } | null): Promise<ConfigurationValidationResult> {
  const result: ConfigurationValidationResult = { valid: true, errors: [], jiraConnectivity: "not-checked", jql: "not-checked", warnings: [] };
  if (!credentials) { result.valid = false; result.warnings.push("Jira credentials are not configured in the server environment."); return result; }
  const client = new JiraRestClient(configuration.jiraBaseUrl, credentials);
  const requestId = randomUUID();
  try {
    await client.requestJson<unknown>("/rest/api/3/myself", {}, requestId);
    result.jiraConnectivity = "connected";
  } catch (error) {
    result.valid = false;
    result.jiraConnectivity = error instanceof JiraApiError && error.kind === "authentication" ? "authentication-failed" : "unavailable";
    result.errors.push({ field: "jiraBaseUrl", code: result.jiraConnectivity === "authentication-failed" ? "JIRA_AUTHENTICATION_FAILED" : "JIRA_UNAVAILABLE", message: error instanceof JiraApiError ? error.message : "Unable to connect to Jira." });
    return result;
  }
  try {
    const projectChecks = await mapWithConcurrency(configuration.jiraScope.projectKeys, 3, async (projectKey) => {
      try { await client.requestJson(`/rest/api/3/project/${encodeURIComponent(projectKey)}`, {}, randomUUID()); return null; }
      catch { return { field: "jiraScope.projectKeys", code: "JIRA_PROJECT_INVALID", message: `Jira project ${projectKey} is not available to the configured account.` }; }
    });
    result.errors.push(...projectChecks.filter((error): error is NonNullable<typeof error> => error !== null));
    const boardChecks = await mapWithConcurrency(configuration.jiraScope.boardIds, 3, async (boardId) => {
      try { await client.requestJson(`/rest/agile/1.0/board/${boardId}`, {}, randomUUID()); return null; }
      catch { return { field: "jiraScope.boardIds", code: "JIRA_BOARD_INVALID", message: `Jira board ${boardId} is not available to the configured account.` }; }
    });
    result.errors.push(...boardChecks.filter((error): error is NonNullable<typeof error> => error !== null));
    const fields = await client.requestJson<JiraField[]>("/rest/api/3/field", {}, randomUUID());
    const known = new Map(fields.data.map((field) => [field.id, field]));
    const mappings = Object.entries(configuration.sapFieldMappings);
    for (const [key, mapping] of mappings) {
      const jiraField = known.get(mapping.fieldId);
      if (!jiraField) result.errors.push({ field: `sapFieldMappings.${key}`, code: "JIRA_FIELD_NOT_FOUND", message: "The configured Jira field does not exist or is not accessible." });
      else if (!compatible(mapping.expectedType, jiraField.schema?.type)) result.errors.push({ field: `sapFieldMappings.${key}`, code: "JIRA_FIELD_TYPE_MISMATCH", message: "The Jira field type does not match the configured expected type." });
    }
  } catch { result.warnings.push("Jira field metadata could not be checked; field IDs remain unverified."); }
  try {
    const jql = buildScopedJql(configuration);
    await client.requestJson("/rest/api/3/search/jql", { method: "POST", body: { jql, fields: ["key"], maxResults: 1 } }, randomUUID());
    result.jql = "valid";
  } catch (error) {
    result.jql = "invalid";
    result.errors.push({ field: "jiraScope.customJql", code: error instanceof JiraApiError ? "JIRA_JQL_INVALID" : "JIRA_QUERY_FAILED", message: error instanceof JiraApiError ? error.message : "The Jira query could not be validated." });
  }
  result.valid = result.errors.length === 0;
  return result;
}

function compatible(expected: string, actual?: string): boolean {
  const variants: Record<string, string[]> = { string: ["string", "any"], number: ["number"], date: ["date", "datetime"], user: ["user"], option: ["option", "array"], labels: ["array"], sprint: ["array"] };
  return !actual || (variants[expected] ?? []).includes(actual);
}
