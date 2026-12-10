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

## Test

```powershell
.\.venv\Scripts\python.exe -m unittest -v
```
