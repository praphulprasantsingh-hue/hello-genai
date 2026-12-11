# QA Report

**Application:** Weekly Jira report workspace

**QA scope:** Main page navigation, visible page controls, Jira configuration, and report generation using project `EPMCDMETST`
**Status:** In progress. The latest generation was still `Running` at 65% when this report was written.

## Summary

The application pages loaded and the Jira configuration flow was exercised. Jira authentication and configuration validation now pass for `https://jiraeu.epam.com` and project `EPMCDMETST` (EPM-CDME-TEST). The first generation attempt was cancelled because the app was requesting a large project in 100-issue pages. A later attempt reached persistence and failed because numeric Jira epic IDs were being inserted into a UUID column. Both causes have been addressed in the backend, and a third UI-submitted generation is running. No final report result has been confirmed yet.

## Pages visited and visible elements

The shared header and footer appeared across the pages. The header contains the `JR` mark, “Weekly status,” “Jira report workspace,” and links for Dashboard, Configuration, Generate report, Report history, and Data quality. The footer reads “Local workspace” and “Drafts stay under your review.”

| Page | Visible elements observed | Screenshot |
|---|---|---|
| Dashboard (starting page) | “REPORTING WORKSPACE” label, Dashboard heading and description, **Generate report** button; Jira status card showing `not_configured` at capture time; Configuration card with **Edit** / **Configure Jira scope** links and “No configuration saved yet”; Weekly report card showing **Disabled** and schedule setup text; Recent reports section with **View history** and empty-state text. | [dashboard.png](../artifacts/screenshots/dashboard.png) |
| Configuration | Configuration heading and description; form fields for Configuration name, Jira base URL, Project keys, Board IDs, Custom JQL, Team name, Time zone, and Local output directory; **Validate configuration** and **Save configuration** buttons. Weekly schedule form contains the enable checkbox, Day of week selector, Local time input, Schedule time zone input, next-run/empty-state text, and **Save schedule** button. | [configuration.png](../artifacts/screenshots/configuration.png) |
| Generate report | Generate report heading and description; Start date (inclusive) and End date (exclusive) date inputs; text explaining that blank dates use the previous seven calendar days in UTC; **Generate draft** button. The result panel showed generation state and progress/error text, plus **Cancel generation** while running or **Review draft** when a report is available. | [generate-report.png](../artifacts/screenshots/generate-report.png), [latest flow capture](../artifacts/ui-flow-generation-result.png) |
| Report history | Period from/through date inputs; Review status dropdown defaulting to All; empty-state text (“No reports match these filters”); **Generate a report** button. | [report-history.png](../artifacts/screenshots/report-history.png) |
| Data quality | Resolution and Severity dropdowns defaulting to All; **Update configuration** and **Retry with a new report** links; empty-state text (“No exceptions to show”); **Generate a report** button. | [data-quality.png](../artifacts/screenshots/data-quality.png) |
| Report review | **Back to history** link; “Report unavailable” heading and explanatory text that the requested report was not found. This route was opened with a fake report ID while no reports existed. | [report-review.png](../artifacts/screenshots/report-review.png) |

## Flow exercised

1. Opened the Dashboard at `http://127.0.0.1:5173/` and visited the main routes listed above.
2. Entered Jira connection settings on the server through the ignored local `.env` file. Credentials were not copied into this report.
3. Checked Jira identity and project access. Jira REST API v2 authenticated successfully, and project `EPMCDMETST` was accessible.
4. Validated configuration for the project. The initial settings failed because the project does not have the default `Impediment` issue type and several default SAP field mappings did not match this Jira instance. After adjusting the scope and mappings, validation returned `valid: true`, `jiraConnectivity: connected`, and `jql: valid`.
5. Saved the project configuration and clicked **Generate draft** in the browser, leaving the reporting dates blank to use the configured previous seven days.
6. Checked the generation API/database state and the browser status panel.

## Bugs and fixes

| Finding | Result / fix |
|---|---|
| Initial generation returned `JIRA_NOT_CONFIGURED` because Jira credentials were blank. | User updated `.env`; backend was restarted with the values. No credentials are included here. |
| This Jira instance returned 404 for REST API v3 while REST API v2 authenticated and returned the project. | Updated the Jira client and related configuration/source/report references to use Jira v2-compatible paths and offset pagination. The live smoke check for identity and a one-issue project search passed. |
| The default `Impediment` issue type made the project JQL invalid. Default SAP field mappings also had missing/type-mismatched IDs. | Configured issue types Epic, Story, Task, and Bug; mapped the project’s Product, Testing Phase, External issue ID, and Environment fields. Configuration validation then passed. |
| The first project-wide fetch was slow at 100 results per page. That run was cancelled at 5%. | Raised the worker page size to 500 and the client’s bounded page size to 1,000. Jira confirmed that 1,000 results per page are supported. |
| The next run failed with PostgreSQL `22P02`: a numeric Jira epic ID was inserted into the milestone UUID column. | Changed epic milestone IDs to stable UUIDs derived from their Jira issue keys. Unit/domain checks and the live Jira smoke check passed after the fix. |
| The latest run is slow in exception persistence for the large scope. PostgreSQL showed repeated `data_quality_exceptions` inserts waiting on WAL sync. | Unresolved performance issue. Exception records are inserted one at a time; this is likely costly for a project with more than 55,000 matching issues. |

## Current status and remaining check

The latest UI-submitted generation ID is `5fb8959d-0ee7-4be0-8c5c-a03624b8da53`. Its backend state was **Running at 65%**, with no error code, at the last check for this report. It had moved beyond Jira retrieval into report processing/persistence; the browser status panel still displayed 5% because it had not refreshed to the latest backend state. PostgreSQL was actively inserting data quality exceptions with WAL sync waits. The selected project has more than 55,000 issues matching the configured issue types, so this test uses a large dataset and generation completion remains pending.

**Passes:** main routes loaded; Jira v2 authentication and project access; Jira configuration validation; UI submission of report generation.

**Pending:** confirm the latest generation reaches Completed, open the resulting review page, and inspect the generated draft.

## Test checks run

- Jira client unit tests: **10 passed**.
- Report-domain and Jira client tests: **19 passed**.
- Live Jira smoke test against `EPMCDMETST`: **1 passed**.
- Server TypeScript build: **passed**.
- Full report generation: **pending** at report time.
