# Weekly Jira Status Report Generator

Generate a Markdown draft from Jira issue data using the Jira REST API.

## Configuration

Set these environment variables before running:

- `JIRA_BASE_URL` - Jira base URL, for example `https://jira.example.com`
- `JIRA_EMAIL` - Jira account or service-account identifier
- `JIRA_API_TOKEN` - Jira API token or personal access token
- `JIRA_PROJECT_KEYS` - comma-separated project keys
- `JIRA_TEAM_NAME` - optional team name
- `JIRA_CUSTOM_JQL` - optional custom JQL
- `REPORT_TIME_ZONE` - optional IANA time zone, defaults to `UTC`
- `REPORT_OUTPUT_DIR` - optional output directory, defaults to `work/reports/generated`

Do not place credentials in source files or report output.

## Run

```powershell
.\.venv\Scripts\python.exe main.py
```

The CLI writes a dated Markdown draft into the configured output directory.

## KPI Metrics

Generate Jira KPI metrics and an executive summary with:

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

The command uses `JIRA_EMAIL` and `JIRA_API_TOKEN` from the environment. Story points default to `customfield_10016`; milestone fields and the 2-day aging and 3-day due-date thresholds can be overridden with CLI options.

## Test

```powershell
.\.venv\Scripts\python.exe -m unittest -v
```

## Validate Walkthroughs with AI

Run one fresh AI CLI process for every matching walkthrough and save each result:

```powershell
.\.venv\Scripts\python.exe tools\validate_with_ai.py
```

The default command is `copilot`; use `--ai-command` and `--ai-arguments` to select another CLI. Results are written under `work/validation-results/` with a path matching each target file.

Preview matched targets without invoking the AI CLI:

```powershell
.\.venv\Scripts\python.exe tools\validate_with_ai.py --dry-run
```
