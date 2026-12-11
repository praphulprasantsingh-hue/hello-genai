# Use Jira Metrics

- Use [`tools/metrics.py`](../tools/metrics.py) when a user asks for Jira KPIs, sprint metrics, an executive summary, or a Markdown report covering completed, in-progress, blocked, carry-over, velocity, aging-risk, due-date-risk, or milestone health data.
- Run the tool from the repository root with the repository virtual-environment interpreter.
- Require `--period-start`, `--period-end`, `--previous-sprint`, and `--current-sprint`.
- Supply `--jql` and `--jira-base-url` as arguments, or set `JIRA_CUSTOM_JQL` and `JIRA_BASE_URL` in the environment.
- Supply `JIRA_EMAIL` and `JIRA_API_TOKEN` through environment variables; never place credentials in command-line arguments or report output.
- Use ISO 8601 timestamps with explicit UTC offsets for `--period-start` and `--period-end`; require the end to be later than the start.
- Use `--story-points-field` for the Jira story-point field, defaulting to `customfield_10016`.
- Use `--milestone-name-field`, `--milestone-target-date-field`, `--milestone-status-field`, and `--milestone-progress-field` to map milestone fields when their Jira names differ from the defaults.
- Use `--aging-days` and `--due-warning-days` to configure thresholds; the defaults are 2 and 3 days.
- Add `--output <path>` to write a Markdown report, or omit it to print the report to standard output.
- Example:
  ```powershell
  .\.venv\Scripts\python.exe tools\metrics.py `
    --jira-base-url "https://jira.example.com" `
    --jql "project = SAP ORDER BY updated DESC" `
    --period-start "2026-12-01T00:00:00+00:00" `
    --period-end "2026-12-08T00:00:00+00:00" `
    --previous-sprint "Sprint 1" `
    --current-sprint "Sprint 2" `
    --output "work/reports/generated/kpis.md"
  ```
- Present every KPI with its source period or sprint context.
- Preserve `Not enough data` when required Jira fields are unavailable; never substitute zero or infer missing values.
- Report the overall RAG status and summarize progress, risks, blockers, milestone health, and required decisions.
- If Jira authentication, connectivity, or JQL retrieval fails, report the tool error and do not fabricate metrics.
