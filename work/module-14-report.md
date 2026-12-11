# Module 14 Completion Report

## Backlog Contents
# Weekly Jira Status Report Generator - Implementation Backlog

Priority: secure Jira connectivity first.

Execution order: follow the phases below as written. The backlog includes existing implementation state where it is already complete.

Implementation-route labels:
- **MCP**: use an existing MCP server for the task's external-data access.
- **custom skill**: implement repository-specific workflow, transformation, validation, rendering, testing, or documentation.

No current MCP server fully covers a backlog task. GitKraken is suitable only for limited Jira issue lookup and verification; all Jira retrieval, report, and quality logic remains a custom skill.

## 1. Setup

**Assignment:** All Phase 1 GitHub issues are designated to be completed by GitHub Copilot.

### Repository and environment
- [x] Create the project repository and confirm the root working directory. — [custom skill]
- [x] Configure `.gitignore` for `.venv`, Python bytecode, caches, and local generated reports. — [custom skill]
- [x] Configure a project-local Python environment using Python 3.12 or later. — [custom skill]
- [ ] Create a dependency manifest for runtime and test dependencies. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#7](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/7)
- [ ] Add a standard CLI entry point and package/module layout that matches the implementation architecture. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#10](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/10)
- [ ] Define a local configuration file format for non-secret Jira and report settings. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#9](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/9)
- [ ] Add environment-variable loading for secrets and secret-free configuration overrides. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#14](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/14)
- [ ] Document setup commands and supported Python versions in `README.md`. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#15](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/15)

### Jira configuration decisions
- [ ] Configure the Jira base URL, project keys, and team scope. — [custom skill]
- [ ] Identify board and sprint identifiers for each included board. — [custom skill]
- [ ] Map the Jira field IDs for SAP workstream, implementation phase, transport/request ID, and environment. — [custom skill]
- [ ] Confirm milestone sources: Jira epics, versions/releases, or both. — [custom skill]
- [ ] Confirm the upcoming-sprint rule for multiple boards. — [custom skill]
- [ ] Confirm carry-over and velocity definitions. — [custom skill]
- [ ] Configure the aging and due-date thresholds used for RAG status. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#3](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/3)
- [ ] Confirm the reporting time zone and weekly run time. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#5](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/5)
- [ ] Confirm the generated Markdown filename convention. — [custom skill] — [praphulprasantsingh-hue/jira-confluence-automation#1](https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/1)

## 2. Core Features

### Configuration and validation
- [ ] Implement `config.py` to load non-sensitive settings from a local file and environment variables. — [custom skill]
- [ ] Validate required values: Jira base URL, authentication inputs, project scope, time zone, and output directory. — [custom skill]
- [ ] Validate configured Jira issue types and custom JQL before retrieval. — [custom skill]
- [ ] Return actionable, non-sensitive configuration errors that identify missing or invalid values. — [custom skill]
- [ ] Store a configuration version in report metadata. — [custom skill]
- [ ] Prevent credentials from being read from or written to the configuration file. — [custom skill]

### Jira connectivity
- [ ] Review and harden `jira_client.py` for API-token and personal-access-token authentication. — [custom skill]
- [ ] Implement a clear URL validation and normalization step for the Jira base URL. — [custom skill]
- [ ] Execute Jira REST API searches from `jira_client.py` with bounded page sizes. — [custom skill]
- [ ] Support pagination until all matching Jira issues are retrieved. — [custom skill]
- [ ] Implement authentication, connectivity, timeout, invalid-JQL, HTTP, rate-limit, and partial-response error types. — [custom skill]
- [ ] Mask credentials and authorization headers in every log and diagnostic path. — [custom skill]
- [ ] Validate JQL locally and through Jira before report generation. — [custom skill]
- [ ] Log only response status codes and Jira request IDs, never request headers or tokens. — [custom skill]

### Normalized data models
- [ ] Implement or refine normalized issue models for key, summary, assignee, type, priority, status, dates, labels, sprint, SAP fields, and blocker state. — [custom skill]
- [ ] Implement sprint, epic, and milestone models. — [custom skill]
- [ ] Normalize Jira status values using Jira's status category, not display-name assumptions. — [custom skill]
- [ ] Normalize missing assignees to `Unassigned`. — [custom skill]
- [ ] Normalize missing optional fields to `Not set`. — [custom skill]
- [ ] Preserve source Jira links and issue keys for every normalized record. — [MCP]
- [ ] Deduplicate issue results by Jira issue key across projects and boards. — [custom skill]

### Reporting period and issue scope
- [ ] Calculate the reporting period as the previous seven calendar days using the configured time zone. — [custom skill]
- [ ] Use explicit start and end timestamps in JQL and report metadata. — [custom skill]
- [ ] Include Epic, Story, Task, Bug, and Impediment issue types unless configuration overrides them. — [custom skill]
- [ ] Add team and assignee inclusion rules to the base Jira scope. — [custom skill]
- [ ] Detect issues that entered Jira's Done status category during the reporting period. — [custom skill]
- [ ] Detect issues that are currently in Jira's In Progress status category. — [custom skill]
- [ ] Identify issues due in the next seven calendar days. — [custom skill]
- [ ] Identify issues assigned to the configured upcoming sprint. — [custom skill]
- [ ] Deduplicate and sort the combined planned-work list by due date, priority, and issue key. — [custom skill]

### Executive summary and KPIs
- [ ] Implement `metrics.py` for completed, in-progress, blocked, carry-over, velocity, and aging-risk values. — [custom skill]
- [ ] Display the source period or sprint with every KPI. — [custom skill]
- [ ] Do not convert unavailable metrics into zero. — [custom skill]
- [ ] Calculate carry-over only with the confirmed carry-over definition. — [custom skill]
- [ ] Calculate velocity using the confirmed issue-count or story-point convention. — [custom skill]
- [ ] Implement configurable aging thresholds and due-date warning thresholds. — [custom skill]
- [ ] Implement RAG rules for Red, Amber, Green, and Not enough data. — [custom skill]
- [ ] Add an executive summary that highlights progress, risks, blockers, milestone health, and required decisions. — [custom skill]

### Report sections
- [ ] Implement `report.py` for all sections in the report specification. — [custom skill]
- [ ] Render Completed This Week with Jira links and SAP completion metadata. — [custom skill]
- [ ] Render Work in Progress with assignee, priority, due date, age, SAP phase/workstream, and blocker state. — [custom skill]
- [ ] Render Planned Next Week from the deduplicated due-date and upcoming-sprint union. — [custom skill]
- [ ] Source Risks and Issues primarily from Impediment issue types. — [custom skill]
- [ ] Support configured fallback risk sources using priority, due date, labels, flags, or custom fields. — [custom skill]
- [ ] Identify blockers from impediments, Jira flags, and supported blocker relationships. — [custom skill]
- [ ] Render milestone name, target date, status/progress, RAG, completion percentage, and Jira link. — [custom skill]
- [ ] Render team workload by assignee and issue count only. — [custom skill]
- [ ] Render Data Quality / Exceptions with missing fields and partial retrieval warnings. — [custom skill]
- [ ] Escapes Markdown table and text values safely. — [custom skill]
- [ ] Ensure every issue and milestone reference has a valid Jira URL. — [custom skill]

## 3. Integration

### Data retrieval integration
- [ ] Wire configuration, Jira retrieval, normalization, metrics, and rendering into `main.py`. — [custom skill]
- [ ] Implement a manual CLI command for report generation. — [custom skill]
- [ ] Add CLI options for output directory, time zone, reporting period overrides, and preview mode. — [custom skill]
- [ ] Add a preview or dry-run mode that validates configuration and JQL without writing a final report. — [custom skill]
- [ ] Write the generated draft to the configured output directory using the agreed filename convention. — [custom skill]
- [ ] Add report metadata for reporting period, team, Jira scope, generation timestamp, data source, configuration version, and data status. — [custom skill]

### Jira data mappings
- [ ] Add configurable mapping for SAP module/workstream. — [custom skill]
- [ ] Add configurable mapping for implementation/testing phase. — [custom skill]
- [ ] Add configurable mapping for transport/request ID. — [custom skill]
- [ ] Add configurable mapping for environment. — [custom skill]
- [ ] Add configurable sprint field mapping for Jira deployments that require it. — [custom skill]
- [ ] Add configurable milestone and epic/version field mappings. — [custom skill]
- [ ] Add configurable blocked-status and blocked-flag conventions. — [custom skill]

### Scheduling and review
- [ ] Add a documented local scheduler entry for the confirmed weekly run time. — [custom skill]
- [ ] Generate a Markdown draft only; do not publish or email it automatically. — [custom skill]
- [ ] Ensure scheduled runs use the configured time zone and output directory. — [custom skill]
- [ ] Restrict report output permissions according to the local policy. — [custom skill]
- [ ] Add a human-review checkpoint before external distribution. — [custom skill]

### Security and privacy
- [ ] Load credentials only from environment variables or an approved local secrets mechanism. — [custom skill]
- [ ] Remove credentials, authorization headers, account IDs, email addresses, and private contact details from reports and logs. — [custom skill]
- [ ] Add a final output scan that fails or warns if credential-like values are present. — [custom skill]
- [ ] Avoid reporting internal-only security details. — [custom skill]
- [ ] Use HTTPS for the configured Jira base URL and reject invalid or ambiguous URLs. — [custom skill]

## 4. Testing

### Unit tests
- [ ] Test configuration loading and validation for missing and invalid values. — [custom skill]
- [ ] Test Jira authentication success and authentication failure. — [custom skill]
- [ ] Test invalid base URL, network timeout, connectivity failure, and API rate limits. — [custom skill]
- [ ] Test JQL with and without custom filters. — [custom skill]
- [ ] Test JQL validation and Jira syntax errors. — [custom skill]
- [ ] Test issue pagination and partial API responses. — [custom skill]
- [ ] Test empty Jira results and empty reporting weeks. — [custom skill]
- [ ] Test duplicate issue keys across projects and boards. — [custom skill]
- [ ] Test missing assignee, due date, priority, labels, and custom fields. — [custom skill]
- [ ] Test status-category boundaries and ensure only Jira Done status category counts as completed. — [custom skill]
- [ ] Test issue completion within the reporting period. — [custom skill]
- [ ] Test in-progress, due-next-seven-days, and upcoming-sprint classification. — [custom skill]
- [ ] Test planned-work deduplication and sorting. — [custom skill]
- [ ] Test carry-over moved between sprints. — [custom skill]
- [ ] Test impediments, flags, blocker relationships, and impediments without blocked flags. — [custom skill]
- [ ] Test completed count, in-progress count, blocked count, carry-over, velocity, and aging-risk calculations. — [custom skill]
- [ ] Test Red, Amber, Green, and Not enough data RAG outcomes. — [custom skill]
- [ ] Test milestone success, missed date, missing target date, missing status, and completion percentage. — [custom skill]
- [ ] Test Markdown escaping and Jira URL generation. — [custom skill]
- [ ] Test missing-data labels such as `Unassigned`, `Not set`, and explicit no-data sentences. — [custom skill]
- [ ] Test that credentials never appear in reports or logs. — [custom skill]

### Integration and acceptance tests
- [ ] Create a Jira API fixture or test environment for end-to-end retrieval. — [custom skill]
- [ ] Create a representative SAP Brownfield fixture covering all required report sections. — [custom skill]
- [ ] Run a successful end-to-end report generation and verify the Markdown file exists. — [custom skill]
- [ ] Verify all required report sections are present. — [custom skill]
- [ ] Verify every issue and milestone reference contains a valid Jira link. — [MCP]
- [ ] Verify completed, in-progress, planned, risk, blocker, and milestone records come from source Jira data. — [MCP]
- [ ] Verify partial data and unavailable metrics are visibly marked rather than silently shown as zero. — [custom skill]
- [ ] Verify credentials are absent from the generated report and CLI diagnostics. — [custom skill]
- [ ] Run the manual CLI test and document the exact command and expected output. — [custom skill]
- [ ] Test report generation before and after the configured weekly deadline. — [custom skill]

### Quality gates
- [ ] Run the complete test suite and resolve failing tests. — [custom skill]
- [ ] Review output against every acceptance criterion in `project_spec.md`. — [custom skill]
- [ ] Review report data consistency, sorting, counts, and RAG explanations. — [custom skill]
- [ ] Review privacy and credential handling in logs and generated files. — [custom skill]

## 5. Documentation

### User documentation
- [ ] Add README setup instructions for Python, dependencies, environment variables, and first run. — [custom skill]
- [ ] Document all supported configuration keys and their defaults. — [custom skill]
- [ ] Document Jira project, board, JQL, status, sprint, milestone, and SAP field mappings. — [custom skill]
- [ ] Document authentication setup without embedding secrets or credentials. — [custom skill]
- [ ] Document the manual CLI command and the generated filename convention. — [custom skill]
- [ ] Document local scheduling setup for the supported operating system. — [custom skill]
- [ ] Document the report review and distribution workflow. — [custom skill]

### Operational documentation
- [ ] Document authentication, connectivity, JQL, timeout, rate-limit, and partial-data recovery steps. — [custom skill]
- [ ] Document credential rotation and local secrets handling. — [custom skill]
- [ ] Document report retention and output-directory permissions. — [custom skill]
- [ ] Document how missing and partial data are represented. — [custom skill]
- [ ] Document RAG thresholds and the confirmed carry-over, velocity, and aging rules. — [custom skill]
- [ ] Document Jira custom-field mapping maintenance. — [custom skill]

### Deliverables
- [ ] Keep `project_spec.md` as the source of requirements. — [custom skill]
- [ ] Add a sample configuration file with non-secret values only. — [custom skill]
- [ ] Update `work/reports/template.md` to match final implementation fields. — [custom skill]
- [ ] Verify `work/reports/instructions.md` matches actual CLI behavior and report status values. — [custom skill]
- [ ] Update `work/reports/example.md` only with clearly fictional data. — [custom skill]
- [ ] Add release and handoff notes for the initial local, manual-execution release. — [custom skill]

## GitHub Issues
| Issue URL | Title | Created via MCP? |
|-----------|-------|-----------------|
| https://github.com/praphulprasantsingh-hue/jira-confluence-automation/issues/7 | Create a dependency manifest for runtime and test dependencies. | Yes |

## MCP Tools Used
- github-issue_write
- github-add_issue_comment
- github-list_issues
- github-issue_read
- github-list_repository_collaborators
- labels_fetch
