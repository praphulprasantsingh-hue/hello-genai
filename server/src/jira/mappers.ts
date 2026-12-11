import { createHash } from "node:crypto";
import type { JiraFieldMapping, ReportConfiguration, NormalizedIssue, StatusCategory } from "@weekly-jira-report/shared";

type Json = Record<string, unknown>;
const record = (value: unknown): Json => value && typeof value === "object" && !Array.isArray(value) ? value as Json : {};
const text = (value: unknown): string | null => typeof value === "string" && value.trim() ? value.trim() : null;
const display = (value: unknown): string | null => { const data = record(value); return text(data.displayName) ?? text(data.name) ?? text(data.value); };

export function mapJiraIssue(raw: unknown, baseUrl: string, configuration?: ReportConfiguration, now = new Date()): NormalizedIssue {
  const issue = record(raw); const fields = record(issue.fields); const status = record(fields.status); const category = record(status.statusCategory); const assignee = record(fields.assignee);
  const statusKey = (text(category.key) ?? text(category.name) ?? "").toLowerCase();
  const statusCategory: StatusCategory = statusKey === "done" ? "Done" : statusKey === "indeterminate" || statusKey === "in progress" ? "In Progress" : statusKey === "new" || statusKey === "to do" ? "To Do" : "Unknown";
  const key = text(issue.key) ?? "UNKNOWN";
  const createdAt = text(fields.created);
  const createdTime = createdAt ? Date.parse(createdAt) : NaN;
  const ageDays = Number.isFinite(createdTime) ? Math.max(0, Math.floor((now.getTime() - createdTime) / 86_400_000)) : null;
  const mappings = configuration?.sapFieldMappings;
  return {
    id: text(issue.id) ?? key, key,
    url: key === "UNKNOWN" ? null : `${baseUrl.replace(/\/$/, "")}/browse/${encodeURIComponent(key)}`,
    title: text(fields.summary) ?? "Not set",
    issueType: display(fields.issuetype), status: text(status.name), statusCategory,
    assigneeName: text(assignee.displayName) ?? null,
    priority: display(fields.priority), createdAt, resolvedAt: text(fields.statuscategorychangedate) ?? text(fields.resolutiondate), dueDate: text(fields.duedate), ageDays,
    labels: Array.isArray(fields.labels) ? fields.labels.filter((label): label is string => typeof label === "string").sort() : [],
    sprintName: mapSprint(fields.sprint), sprintNames: mapSprintNames(fields.sprint), blocked: mapBlocked(fields),
    sapModuleOrWorkstream: custom(fields, mappings?.moduleOrWorkstream),
    implementationOrTestingPhase: custom(fields, mappings?.implementationOrTestingPhase),
    transportOrRequestId: custom(fields, mappings?.transportOrRequestId),
    environment: custom(fields, mappings?.environment), sourceRetrievedAt: now.toISOString(),
    sourceIssueKey: linkedBlockerKey(fields),
  };
}

export function mapJiraIssues(rawIssues: unknown[], baseUrl: string, configuration?: ReportConfiguration, now = new Date()): NormalizedIssue[] {
  const byKey = new Map<string, NormalizedIssue>();
  for (const raw of rawIssues) { const issue = mapJiraIssue(raw, baseUrl, configuration, now); if (!byKey.has(issue.key)) byKey.set(issue.key, issue); }
  return [...byKey.values()].sort((a, b) => a.key.localeCompare(b.key, "en", { numeric: true }));
}

export function mapJiraSprint(raw: unknown, boardId: number, baseUrl: string, retrievedAt = new Date().toISOString()) {
  const sprint = record(raw); const id = Number(sprint.id);
  return { id: String(id), jiraSprintId: id, name: text(sprint.name) ?? "Not set", startDate: text(sprint.startDate), endDate: text(sprint.endDate), state: ["future", "active", "closed"].includes(String(sprint.state)) ? sprint.state as "future" | "active" | "closed" : "unknown" as const, boardId, sourceUrl: Number.isFinite(id) ? `${baseUrl.replace(/\/$/, "")}/secure/RapidBoard.jspa?rapidView=${boardId}&sprint=${id}` : null, retrievedAt };
}

export function mapJiraEpic(raw: unknown, baseUrl: string, retrievedAt = new Date().toISOString()) {
  const issue = record(raw); const fields = record(issue.fields); const key = text(issue.key) ?? "UNKNOWN";
  const progress = record(fields.progress); const percentage = typeof progress.percent === "number" ? progress.percent : null;
  const dueDate = text(fields.duedate);
  return { id: stableMilestoneId(key), sourceType: "jira-epic" as const, sourceIdentifier: key, name: text(fields.summary) ?? "Not set", targetDate: dueDate, status: display(fields.status), progress: percentage === null ? null : `${percentage}%`, ragStatus: dueDate && dueDate < new Date().toISOString().slice(0, 10) && percentage !== 100 ? "Red" as const : "Not enough data" as const, sourceUrl: key === "UNKNOWN" ? null : `${baseUrl.replace(/\/$/, "")}/browse/${encodeURIComponent(key)}`, completionPercentage: percentage, retrievedAt };
}

function stableMilestoneId(sourceIdentifier: string): string {
  const hash = createHash("sha1").update(`weekly-jira-report:milestone:${sourceIdentifier}`).digest("hex").slice(0, 32).split("");
  hash[12] = "5";
  hash[16] = ((Number.parseInt(hash[16], 16) & 0x3) | 0x8).toString(16);
  const value = hash.join("");
  return `${value.slice(0, 8)}-${value.slice(8, 12)}-${value.slice(12, 16)}-${value.slice(16, 20)}-${value.slice(20)}`;
}

function custom(fields: Json, mapping?: JiraFieldMapping): string | null { return mapping ? display(fields[mapping.fieldId]) : null; }
function mapSprint(value: unknown): string | null { const items = Array.isArray(value) ? value : value ? [value] : []; return items.map((item) => text(record(item).name)).filter(Boolean).sort().at(-1) ?? null; }
function mapSprintNames(value: unknown): string[] { const items = Array.isArray(value) ? value : value ? [value] : []; return [...new Set(items.map((item) => text(record(item).name)).filter((name): name is string => Boolean(name)))].sort(); }
function mapBlocked(fields: Json): boolean | null {
  if (fields.flagged === true) return true;
  if (Array.isArray(fields.issuelinks)) return fields.issuelinks.some((link) => { const type = record(record(link).type); const name = `${text(type.name) ?? ""} ${text(type.inward) ?? ""} ${text(type.outward) ?? ""}`.toLowerCase(); return name.includes("block"); });
  return null;
}
function linkedBlockerKey(fields: Json): string | null {
  if (!Array.isArray(fields.issuelinks)) return null;
  for (const rawLink of fields.issuelinks) {
    const link = record(rawLink); const type = record(link.type);
    if (`${text(type.name) ?? ""} ${text(type.inward) ?? ""} ${text(type.outward) ?? ""}`.toLowerCase().includes("block")) {
      const related = record(link.outwardIssue ?? link.inwardIssue);
      return text(related.key);
    }
  }
  return null;
}
