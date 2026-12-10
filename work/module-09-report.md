# Module 09 Completion Report

## Tracked Files
```text
.gitignore
README.md
backlog.md
jira_client.py
main.py
models.py
notes.md
project_spec.md
report.py
test_report.py
work/PROJECT_IDEAS.md
work/TODO.md
work/module-03-report.md
work/module-08-report.md
work/module03-task
work/reports/example.md
work/reports/instructions.md
work/reports/template.md
```

## Backlog Commit History
```text
c2ece71 Add implementation backlog
```

## backlog.md Contents
# Weekly Jira Status Report Generator - Implementation Backlog

Priority: secure Jira connectivity first.

Execution order: follow the phases below as written. The backlog includes existing implementation state where it is already complete.

## 1. Setup

### Repository and environment
- [x] Create the project repository and confirm the root working directory.
- [x] Configure `.gitignore` for `.venv`, Python bytecode, caches, and local generated reports.
- [x] Configure a project-local Python environment using Python 3.12 or later.
- [ ] Create a dependency manifest for runtime and test dependencies.
- [ ] Add a standard CLI entry point and package/module layout that matches the implementation architecture.
- [ ] Define a local configuration file format for non-secret Jira and report settings.
- [ ] Add environment-variable loading for secrets and secret-free configuration overrides.
- [ ] Document setup commands and supported Python versions in `README.md`.

### Jira configuration decisions
- [ ] Configure the Jira base URL, project keys, and team scope.
- [ ] Identify board and sprint identifiers for each included board.
- [ ] Map the Jira field IDs for SAP workstream, implementation phase, transport/request ID, and environment.
- [ ] Confirm milestone sources: Jira epics, versions/releases, or both.
- [ ] Confirm the upcoming-sprint rule for multiple boards.
- [ ] Confirm carry-over and velocity definitions.
- [ ] Configure the aging and due-date thresholds used for RAG status.
- [ ] Confirm the reporting time zone and weekly run time.
- [ ] Confirm the generated Markdown filename convention.

## 2. Core Features

### Configuration and validation
- [ ] Implement `config.py` to load non-sensitive settings from a local file and environment variables.
- [ ] Validate required values: Jira base URL, authentication inputs, project scope, time zone, and output directory.
- [ ] Validate configured Jira issue types and custom JQL before retrieval.
- [ ] Return actionable, non-sensitive configuration errors that identify missing or invalid values.
- [ ] Store a configuration version in report metadata.
- [ ] Prevent credentials from being read from or written to the configuration file.

### Jira connectivity
- [ ] Review and harden `jira_client.py` for API-token and personal-access-token authentication.
- [ ] Implement a clear URL validation and normalization step for the Jira base URL.
- [ ] Execute Jira REST API searches from `jira_client.py` with bounded page sizes.
- [ ] Support pagination until all matching Jira issues are retrieved.
- [ ] Implement authentication, connectivity, timeout, invalid-JQL, HTTP, rate-limit, and partial-response error types.
- [ ] Mask credentials and authorization headers in every log and diagnostic path.
- [ ] Validate JQL locally and through Jira before report generation.
- [ ] Log only response status codes and Jira request IDs, never request headers or tokens.

### Normalized data models
- [ ] Implement or refine normalized issue models for key, summary, assignee, type, priority, status, dates, labels, sprint, SAP fields, and blocker state.
- [ ] Implement sprint, epic, and milestone models.
- [ ] Normalize Jira status values using Jira's status category, not display-name assumptions.
- [ ] Normalize missing assignees to `Unassigned`.
- [ ] Normalize missing optional fields to `Not set`.
- [ ] Preserve source Jira links and issue keys for every normalized record.
- [ ] Deduplicate issue results by Jira issue key across projects and boards.

### Reporting period and issue scope
- [ ] Calculate the reporting period as the previous seven calendar days using the configured time zone.
- [ ] Use explicit start and end timestamps in JQL and report metadata.
- [ ] Include Epic, Story, Task, Bug, and Impediment issue types unless configuration overrides them.
- [ ] Add team and assignee inclusion rules to the base Jira scope.
- [ ] Detect issues that entered Jira's Done status category during the reporting period.
- [ ] Detect issues that are currently in Jira's In Progress status category.
- [ ] Identify issues due in the next seven calendar days.
- [ ] Identify issues assigned to the configured upcoming sprint.
- [ ] Deduplicate and sort the combined planned-work list by due date, priority, and issue key.

### Executive summary and KPIs
- [ ] Implement `metrics.py` for completed, in-progress, blocked, carry-over, velocity, and aging-risk values.
- [ ] Display the source period or sprint with every KPI.
- [ ] Do not convert unavailable metrics into zero.
- [ ] Calculate carry-over only with the confirmed carry-over definition.
- [ ] Calculate velocity using the confirmed issue-count or story-point convention.
- [ ] Implement configurable aging thresholds and due-date warning thresholds.
- [ ] Implement RAG rules for Red, Amber, Green, and Not enough data.
- [ ] Add an executive summary that highlights progress, risks, blockers, milestone health, and required decisions.

### Report sections
- [ ] Implement `report.py` for all sections in the report specification.
- [ ] Render Completed This Week with Jira links and SAP completion metadata.
- [ ] Render Work in Progress with assignee, priority, due date, age, SAP phase/workstream, and blocker state.
- [ ] Render Planned Next Week from the deduplicated due-date and upcoming-sprint union.
- [ ] Source Risks and Issues primarily from Impediment issue types.
- [ ] Support configured fallback risk sources using priority, due date, labels, flags, or custom fields.
- [ ] Identify blockers from impediments, Jira flags, and supported blocker relationships.
- [ ] Render milestone name, target date, status/progress, RAG, completion percentage, and Jira link.
- [ ] Render team workload by assignee and issue count only.
- [ ] Render Data Quality / Exceptions with missing fields and partial retrieval warnings.
- [ ] Escapes Markdown table and text values safely.
- [ ] Ensure every issue and milestone reference has a valid Jira URL.

## 3. Integration

### Data retrieval integration
- [ ] Wire configuration, Jira retrieval, normalization, metrics, and rendering into `main.py`.
- [ ] Implement a manual CLI command for report generation.
- [ ] Add CLI options for output directory, time zone, reporting period overrides, and preview mode.
- [ ] Add a preview or dry-run mode that validates configuration and JQL without writing a final report.
- [ ] Write the generated draft to the configured output directory using the agreed filename convention.
- [ ] Add report metadata for reporting period, team, Jira scope, generation timestamp, data source, configuration version, and data status.

### Jira data mappings
- [ ] Add configurable mapping for SAP module/workstream.
- [ ] Add configurable mapping for implementation/testing phase.
- [ ] Add configurable mapping for transport/request ID.
- [ ] Add configurable mapping for environment.
- [ ] Add configurable sprint field mapping for Jira deployments that require it.
- [ ] Add configurable milestone and epic/version field mappings.
- [ ] Add configurable blocked-status and blocked-flag conventions.

### Scheduling and review
- [ ] Add a documented local scheduler entry for the confirmed weekly run time.
- [ ] Generate a Markdown draft only; do not publish or email it automatically.
- [ ] Ensure scheduled runs use the configured time zone and output directory.
- [ ] Restrict report output permissions according to the local policy.
- [ ] Add a human-review checkpoint before external distribution.

### Security and privacy
- [ ] Load credentials only from environment variables or an approved local secrets mechanism.
- [ ] Remove credentials, authorization headers, account IDs, email addresses, and private contact details from reports and logs.
- [ ] Add a final output scan that fails or warns if credential-like values are present.
- [ ] Avoid reporting internal-only security details.
- [ ] Use HTTPS for the configured Jira base URL and reject invalid or ambiguous URLs.

## 4. Testing

### Unit tests
- [ ] Test configuration loading and validation for missing and invalid values.
- [ ] Test Jira authentication success and authentication failure.
- [ ] Test invalid base URL, network timeout, connectivity failure, and API rate limits.
- [ ] Test JQL with and without custom filters.
- [ ] Test JQL validation and Jira syntax errors.
- [ ] Test issue pagination and partial API responses.
- [ ] Test empty Jira results and empty reporting weeks.
- [ ] Test duplicate issue keys across projects and boards.
- [ ] Test missing assignee, due date, priority, labels, and custom fields.
- [ ] Test status-category boundaries and ensure only Jira Done status category counts as completed.
- [ ] Test issue completion within the reporting period.
- [ ] Test in-progress, due-next-seven-days, and upcoming-sprint classification.
- [ ] Test planned-work deduplication and sorting.
- [ ] Test carry-over moved between sprints.
- [ ] Test impediments, flags, blocker relationships, and impediments without blocked flags.
- [ ] Test completed count, in-progress count, blocked count, carry-over, velocity, and aging-risk calculations.
- [ ] Test Red, Amber, Green, and Not enough data RAG outcomes.
- [ ] Test milestone success, missed date, missing target date, missing status, and completion percentage.
- [ ] Test Markdown escaping and Jira URL generation.
- [ ] Test missing-data labels such as `Unassigned`, `Not set`, and explicit no-data sentences.
- [ ] Test that credentials never appear in reports or logs.

### Integration and acceptance tests
- [ ] Create a Jira API fixture or test environment for end-to-end retrieval.
- [ ] Create a representative SAP Brownfield fixture covering all required report sections.
- [ ] Run a successful end-to-end report generation and verify the Markdown file exists.
- [ ] Verify all required report sections are present.
- [ ] Verify every issue and milestone reference contains a valid Jira link.
- [ ] Verify completed, in-progress, planned, risk, blocker, and milestone records come from source Jira data.
- [ ] Verify partial data and unavailable metrics are visibly marked rather than silently shown as zero.
- [ ] Verify credentials are absent from the generated report and CLI diagnostics.
- [ ] Run the manual CLI test and document the exact command and expected output.
- [ ] Test report generation before and after the configured weekly deadline.

### Quality gates
- [ ] Run the complete test suite and resolve failing tests.
- [ ] Review output against every acceptance criterion in `project_spec.md`.
- [ ] Review report data consistency, sorting, counts, and RAG explanations.
- [ ] Review privacy and credential handling in logs and generated files.

## 5. Documentation

### User documentation
- [ ] Add README setup instructions for Python, dependencies, environment variables, and first run.
- [ ] Document all supported configuration keys and their defaults.
- [ ] Document Jira project, board, JQL, status, sprint, milestone, and SAP field mappings.
- [ ] Document authentication setup without embedding secrets or credentials.
- [ ] Document the manual CLI command and the generated filename convention.
- [ ] Document local scheduling setup for the supported operating system.
- [ ] Document the report review and distribution workflow.

### Operational documentation
- [ ] Document authentication, connectivity, JQL, timeout, rate-limit, and partial-data recovery steps.
- [ ] Document credential rotation and local secrets handling.
- [ ] Document report retention and output-directory permissions.
- [ ] Document how missing and partial data are represented.
- [ ] Document RAG thresholds and the confirmed carry-over, velocity, and aging rules.
- [ ] Document Jira custom-field mapping maintenance.

### Deliverables
- [ ] Keep `project_spec.md` as the source of requirements.
- [ ] Add a sample configuration file with non-secret values only.
- [ ] Update `work/reports/template.md` to match final implementation fields.
- [ ] Verify `work/reports/instructions.md` matches actual CLI behavior and report status values.
- [ ] Update `work/reports/example.md` only with clearly fictional data.
- [ ] Add release and handoff notes for the initial local, manual-execution release.
