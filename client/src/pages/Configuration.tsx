import { useState } from "react";
import PageHeader from "../components/PageHeader";
import FormField from "../components/FormField";
import WarningPanel from "../components/WarningPanel";
import { useConfiguration, useSaveConfiguration } from "../hooks/useConfiguration";
import { apiRequest } from "../api/client";
import type { ReportConfiguration, ConfigurationValidationResult } from "@weekly-jira-report/shared";
import { useSaveSchedule, useSchedule } from "../hooks/useSchedule";

const blank = (): Partial<ReportConfiguration> => ({ name: "Weekly Jira report", jiraBaseUrl: "", jiraScope: { projectKeys: [], boardIds: [], issueTypes: ["Epic", "Story", "Task", "Bug", "Impediment"], customJql: null }, reportingPeriod: { mode: "previous-seven-days" }, timeZone: "UTC", teamRules: { teamName: "", members: [] }, sapFieldMappings: { moduleOrWorkstream: { fieldId: "customfield_10001", expectedType: "string" }, implementationOrTestingPhase: { fieldId: "customfield_10002", expectedType: "string" }, transportOrRequestId: { fieldId: "customfield_10003", expectedType: "string" }, environment: { fieldId: "customfield_10004", expectedType: "string" } }, ragThresholds: { criticalPriorities: ["Highest", "Critical"], highPriorities: ["High"], dueSoonDays: 3, agingDays: 14 }, outputDirectory: "work/reports/generated" });

export default function Configuration() {
  const current = useConfiguration();
  const save = useSaveConfiguration();
  const stored = current.data?.data.configuration;
  const [draft, setDraft] = useState<Partial<ReportConfiguration> | null>(null);
  const [projects, setProjects] = useState("");
  const [validation, setValidation] = useState<ConfigurationValidationResult | null>(null);
  const schedule = useSchedule(); const saveSchedule = useSaveSchedule();
  const form = draft ?? stored ?? blank();
  const update = (patch: Partial<ReportConfiguration>) => setDraft({ ...form, ...patch });
  const mutateScope = (patch: Partial<NonNullable<ReportConfiguration["jiraScope"]>>) => update({ jiraScope: { ...form.jiraScope!, ...patch } });
  const saveForm = async (event: React.FormEvent) => { event.preventDefault(); setValidation(null); try { await save.mutateAsync({ configuration: { ...form, jiraScope: { ...form.jiraScope!, projectKeys: (projects || form.jiraScope!.projectKeys.join(",")).split(",").map((key) => key.trim().toUpperCase()).filter(Boolean) } }, ...(current.data?.data.version ? { expectedVersion: current.data.data.version } : {}) }); setDraft(null); } catch {} };
  const validate = async () => { try { const result = await apiRequest<ConfigurationValidationResult>("/configuration/validate", { method: "POST", body: JSON.stringify({ ...form, jiraScope: { ...form.jiraScope!, projectKeys: projects.split(",").map((key) => key.trim().toUpperCase()).filter(Boolean) } }) }); setValidation(result.data); } catch (error) { setValidation({ valid: false, errors: [{ field: "jira", code: "VALIDATION_REQUEST_FAILED", message: error instanceof Error ? error.message : "Validation failed." }], jiraConnectivity: "unavailable", jql: "not-checked", warnings: [] }); } };
  return (
    <section className="page-stack" aria-labelledby="configuration-title">
      <PageHeader kicker="SETUP" title="Configuration" description="Set report scope, team rules, and calculation thresholds." />
      {current.isLoading && <p role="status">Loading configuration…</p>}
      {current.isError && <WarningPanel title="Configuration unavailable">{current.error.message}</WarningPanel>}
      <form className="panel form-grid" onSubmit={(event) => void saveForm(event)}>
        <h2>Jira and report scope</h2>
        <FormField id="config-name" label="Configuration name" required><input value={form.name ?? ""} onChange={(e) => update({ name: e.target.value })} required /></FormField>
        <FormField id="jira-url" label="Jira base URL" hint="Credentials are set on the server through environment variables." required><input type="url" value={form.jiraBaseUrl ?? ""} onChange={(e) => update({ jiraBaseUrl: e.target.value })} placeholder="https://jira.example.com" required /></FormField>
        <FormField id="project-keys" label="Project keys" hint="Comma-separated Jira project keys." required><input value={projects || form.jiraScope?.projectKeys.join(", ") || ""} onChange={(e) => setProjects(e.target.value)} placeholder="APP, OPS" required /></FormField>
        <FormField id="board-ids" label="Board IDs" hint="Optional, comma-separated numeric board IDs."><input value={form.jiraScope?.boardIds.join(", ") ?? ""} onChange={(e) => mutateScope({ boardIds: e.target.value.split(",").map(Number).filter(Number.isFinite) })} /></FormField>
        <FormField id="custom-jql" label="Custom JQL"><textarea rows={3} value={form.jiraScope?.customJql ?? ""} onChange={(e) => mutateScope({ customJql: e.target.value || null })} /></FormField>
        <FormField id="team-name" label="Team name" required><input value={form.teamRules?.teamName ?? ""} onChange={(e) => update({ teamRules: { ...form.teamRules!, teamName: e.target.value } })} required /></FormField>
        <FormField id="timezone" label="Time zone" hint="Use an IANA zone, such as America/New_York." required><input value={form.timeZone ?? "UTC"} onChange={(e) => update({ timeZone: e.target.value })} required /></FormField>
        <FormField id="output-directory" label="Local output directory" required><input value={form.outputDirectory ?? ""} onChange={(e) => update({ outputDirectory: e.target.value })} required /></FormField>
        <div className="form-actions"><button className="button button--secondary" type="button" onClick={() => void validate()}>Validate configuration</button><button className="button button--primary" type="submit" disabled={save.isPending}>{save.isPending ? "Saving…" : "Save configuration"}</button></div>
        {save.isError && <WarningPanel title="Could not save configuration">{save.error.message}</WarningPanel>}
        {validation && <div role="status" aria-live="polite">{validation.valid ? "Configuration is valid." : validation.errors.map((error) => error.message).join(" ")}</div>}
      </form>
      <form className="panel form-grid" onSubmit={(event) => { event.preventDefault(); const data = new FormData(event.currentTarget); saveSchedule.mutate({ enabled: data.get("schedule-enabled") === "on", dayOfWeek: Number(data.get("schedule-day")), localTime: String(data.get("schedule-time")), timeZone: String(data.get("schedule-zone")) }); }}>
        <h2>Weekly schedule</h2><label><input name="schedule-enabled" type="checkbox" defaultChecked={schedule.data?.data.enabled ?? false} /> Enable automatic local draft generation</label>
        <label htmlFor="schedule-day">Day of week</label><select id="schedule-day" name="schedule-day" defaultValue={schedule.data?.data.dayOfWeek ?? 1}>{["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"].map((day, index) => <option key={day} value={index}>{day}</option>)}</select>
        <label htmlFor="schedule-time">Local time</label><input id="schedule-time" name="schedule-time" type="time" defaultValue={schedule.data?.data.localTime ?? "09:00"} />
        <label htmlFor="schedule-zone">Schedule time zone</label><input id="schedule-zone" name="schedule-zone" defaultValue={schedule.data?.data.timeZone ?? form.timeZone ?? "UTC"} />
        <p className="muted">{schedule.data?.data.nextRunAt ? `Next run: ${new Date(schedule.data.data.nextRunAt).toLocaleString()}` : "No automatic run is scheduled."}</p>
        {saveSchedule.isError && <WarningPanel title="Schedule could not be saved">{saveSchedule.error.message}</WarningPanel>}<button className="button button--secondary" disabled={saveSchedule.isPending}>Save schedule</button>
      </form>
    </section>
  );
}
