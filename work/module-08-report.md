# Module 08 Completion Report

## Tracked Files
```text
notes.md
project_spec.md
work/PROJECT_IDEAS.md
work/module-03-report.md
work/module-08-report.md
work/module03-task
```

## Spec Commit History
```text
374dd6f Add project spec
```

## project_spec.md Contents
# Technical Specification: Weekly Jira Status Report Generator

## 1. Overview

The system generates a stakeholder-ready weekly status report for a Scrum Master managing a five-person SAP Brownfield implementation team. It retrieves relevant Jira data, applies reporting rules and RAG thresholds, and produces a Markdown report suitable for human review and distribution to steering committees and product owners.

The initial release is a local, scheduled application with manual execution support. A draft is generated each week, saved as a Markdown file, and reviewed before external distribution.

## 2. Goals

- Reduce manual preparation time for the weekly status report.
- Provide consistent stakeholder visibility into progress, plans, risks, blockers, milestones, and delivery health.
- Connect each reported Jira item to its source record.
- Support an SAP Brownfield implementation by retaining implementation-specific metadata.
- Produce deterministic, traceable output with clear handling of missing or unavailable data.

## 3. Non-goals

- Automatically publishing or emailing reports in the initial release.
- Automatically updating Jira issues or stakeholder systems.
- Replacing Jira dashboards or sprint planning tools.
- Inferring missing SAP, scheduling, or delivery facts.
- Storing Jira credentials in the repository or Markdown output.

## 4. Stakeholders and Use Cases

### Primary Audience

- Steering committee
- Product owners

### Supporting Audience

- SAP workstream leads
- Scrum team
- Relevant business process owners

### Primary Use Cases

- Generate a report covering the previous seven calendar days.
- Review recently completed work and current in-progress work.
- Identify blocked or at-risk work.
- Summarize the next seven days of expected work.
- Report project milestones and RAG health.
- Export or copy the reviewed Markdown into a stakeholder communication channel.

## 5. Functional Requirements

### FR-1: Jira Connectivity

- Connect to Jira using API-token or personal-access-token authentication.
- Support Jira REST API access.
- Use environment variables or a local secrets mechanism for Jira credentials.
- Never write credentials or authorization headers to logs or report files.
- Return a clear, non-sensitive error when authentication or connectivity fails.

### FR-2: Project and Scope Configuration

The application shall support configuration for:

- Jira base URL
- Project keys
- Board or sprint identifiers
- Jira issue types
- Custom JQL filters
- Reporting period
- Team/assignee inclusion rules
- SAP-specific field mappings
- Output directory

At startup, configuration shall be validated and actionable errors shall identify missing values.

### FR-3: Reporting Period

The default reporting period is the previous seven calendar days. Reporting data shall use an explicit start and end timestamp based on the configured time zone.

### FR-4: Issue Scope

Include Epic, Story, Task, Bug, and Impediment issue types unless a valid configuration override excludes them.

Use Jira status categories to classify issues:

- To Do
- In Progress
- Done

No status shall be treated as done unless Jira reports it in the Done status category.

### FR-5: Executive Summary

The report shall include:

- Overall RAG status
- Short narrative summary
- Total issues completed during the period
- Number of active and blocked issues
- Key milestone status
- Highest-priority risks and issues
- Explicit "No data" or "Not set" values where data is unavailable

### FR-6: Completed This Week

List issues that entered a Jira Done status category during the reporting period.

Include where available:

- Issue key and title
- Jira issue link
- Assignee name
- Issue type
- Priority
- SAP module/workstream
- Implementation/testing phase
- Transport/request ID
- Environment
- Completion date

Do not infer SAP-specific values absent from Jira.

### FR-7: Work in Progress

List issues currently in the In Progress status category, including:

- Issue key and title
- Jira issue link
- Assignee name
- Priority
- Due date
- Age
- SAP module/workstream
- Implementation/testing phase
- Blocked state

### FR-8: Planned Next Week

The planning view shall combine:

- Issues due in the next seven calendar days
- Issues assigned to the upcoming sprint

Results shall be deduplicated by Jira issue key and sorted by due date, priority, and issue key.

Include assignee name, sprint name, due date, and relevant SAP fields.

### FR-9: Risks and Issues

Risks and issues shall be sourced primarily from Impediment issue types.

Fallback or additional sources may be configured using:

- Priority
- Due date
- Labels
- Jira flags
- Custom fields

The report shall include issue key, title, priority, assignee, due date, age, labels, summary, and Jira link.

### FR-10: Blockers

The report shall identify blockers using both:

- Dedicated Impediment issues
- Jira flags or blocker-link relationships if supported by the configured JQL/fields

Blockers shall show the issue key, title, priority, assignee, age, due date, and linked source issue when available.

### FR-11: Milestones

Milestones shall be sourced from Jira epics or versions/releases, as configured.

For each milestone, report:

- Name
- Target date
- Current status or progress
- RAG status
- Linked Jira issue or epic
- Completion percentage when Jira data supports it

Missing milestone fields shall be shown as "Not set".

### FR-12: KPIs

The initial KPI set shall include:

- Completed items
- In-progress items
- Blocked item count
- Carry-over count
- Velocity
- Aging-risk count

The implementation shall calculate KPI values from normalized Jira issue data and display the source period/sprint with each value.

### FR-13: RAG Status

Default RAG rules:

- **Red:** a critical/high overdue blocker, or a delivery milestone is missed.
- **Amber:** a warning or aging risk, or an issue approaching due date or ageing threshold.
- **Green:** no red or amber conditions are met.

Threshold values shall be configurable. RAG labels shall not be inferred when required source data is missing.

### FR-14: Assignee Display

The report shall use Jira assignee names for individual attribution.

The generator shall handle missing assignees with "Unassigned". It shall not expose account IDs, email addresses, personal contact details, or credentials.

### FR-15: Jira Links

Every issue with a Jira key shall include a direct Jira issue link. Every milestone or sprint reference shall link to Jira when the Jira URL is available.

### FR-16: Missing Data

Unknown or missing fields shall be rendered as "Not set". The system shall not fabricate values, estimates, completion states, or dates.

### FR-17: Duplicate and Scope Handling

Issues returned by multiple projects or boards shall be deduplicated by Jira issue key. Scope shall be driven by configured JQL and project/board rules.

### FR-18: Custom JQL

Users shall be able to supply custom JQL filters for issue retrieval. JQL shall be validated through the Jira API or during a local preview run, and syntax errors shall identify the failed query.

### FR-19: Draft and Review Workflow

The application shall generate a Markdown draft for human review.

The draft shall include a report metadata section showing:

- Reporting period
- Team
- Jira scope
- Generation timestamp
- Data source and configuration version
- Warning or partial-data status

The application shall not distribute reports automatically in the initial release.

## 6. Report Format

The Markdown output shall use the following default structure:

```markdown
# Weekly Status Report

## Executive Summary
## RAG and KPI Summary
## Completed This Week
## Work in Progress
## Planned Next Week
## Risks and Issues
## Blockers and Dependencies
## Milestones
## Team Workload
## Data Quality / Exceptions
```

"Team Workload" shall report Jira assignee names and issue counts only. It shall not estimate capacity or infer availability.

The report shall support English output. Local-language output remains an open requirement until the target local language and translation/terminology expectations are confirmed.

## 7. Technical Architecture

### Proposed Runtime

- Python 3.12+
- Standard library plus focused Jira HTTP and Markdown libraries
- Jira REST API
- Local scheduler or operating-system task scheduler

### Suggested Modules

- `config.py` - configuration loading and validation
- `jira_client.py` - authenticated Jira API access and JQL
- `models.py` - normalized issue, sprint, epic, and milestone types
- `metrics.py` - KPI, RAG, carry-over, aging, and velocity calculations
- `report.py` - Markdown rendering
- `cli.py` - manual execution and argument handling
- `main.py` - workflow orchestration

### Suggested Configuration

Use environment variables for secrets and a local configuration file for non-sensitive settings.

Examples:

- `JIRA_BASE_URL`
- `JIRA_EMAIL` or service-account identifier
- `JIRA_API_TOKEN`
- `JIRA_PROJECT_KEYS`
- `JIRA_TEAM_NAME`
- `REPORT_OUTPUT_DIR`
- `REPORT_TIME_ZONE`

The configuration file shall not contain credentials.

### Local Scheduling

Support manual execution with a CLI command and weekly scheduling through the host operating system.

## 8. Data Mapping

| Jira concept | Report use |
|---|---|
| Issue key | Deduplication, source linking |
| Summary | Report title |
| Status/status category | Progress classification |
| Assignee display name | Team attribution |
| Issue type | Report grouping |
| Priority | RAG and sorting |
| Created/resolution dates | Aging and completion metrics |
| Due date | Planned work and overdue risks |
| Labels | Risk and workstream tagging |
| Epic/version | Milestone and workstream context |
| Sprint | Planned/carry-over context |
| Blocked flag/Impeding link | Blocker identification |
| SAP module/workstream | SAP-specific grouping |
| Implementation/testing phase | Delivery phase context |
| Transport/request ID | SAP change traceability |
| Environment | SAP environment context |

The exact Jira custom-field identifiers for SAP metadata, sprint, and milestone fields must be mapped during configuration.

## 9. Error Handling

The application shall distinguish:

- Authentication failures
- Invalid Jira base URL
- Invalid project key or JQL
- Missing network connectivity
- API rate limits
- Partial API responses
- Missing Jira fields
- No matching issues

Partial or failed data retrieval shall produce a visible report warning and shall not present unavailable metrics as zero. API failures shall stop draft generation or clearly mark affected sections as unavailable.

## 10. Security and Privacy

- Store credentials outside source control.
- Mask Jira credentials in logs and diagnostics.
- Exclude credentials and personal contact details from reports.
- Avoid reporting internal-only security details.
- Restrict report output permissions according to local organizational policy.
- Log Jira request IDs or response status codes instead of authorization headers or tokens.
- Minimize team personal data to Jira assignee names and issue counts.

## 11. Acceptance Criteria

1. A user can run the generator manually from a local workspace.
2. A configured Jira API token authenticates successfully against Jira.
3. A Markdown report is created in the configured output directory.
4. The report includes all required sections.
5. Completed, in-progress, planned, risk, blocker, and milestone records are sourced from Jira.
6. Jira issue keys are deduplicated across projects/boards.
7. Every issue and milestone reference includes a valid Jira link where available.
8. Missing assignees and fields are labeled "Unassigned" or "Not set".
9. RAG status follows the configured default rules.
10. The report shows partial or unavailable data rather than silent zero values or fabricated values.
11. The report can be reviewed before it is distributed.
12. Credentials do not appear in output files or logs.

## 12. Initial Test Plan

- Jira authentication success and failure
- JQL with and without custom filters
- Empty reporting week
- Duplicate issue key across projects/boards
- Missing assignee
- Missing due date, priority, or custom field
- Jira API timeout and partial failure
- Status category boundary handling
- Completed issue in reporting period
- Carry-over issue moved between sprints
- Upcoming-sprint and next-seven-days deduplication
- Impediment issue without blocked flag
- Red, amber, and green RAG conditions
- Milestone success, missed date, and missing target date
- Markdown output escaping and Jira URL generation

## 13. Open Questions to Resolve Before Implementation

1. What is the Jira Cloud base URL?
2. What Jira project keys or board IDs should be included?
3. What are the five team member names or Jira identities?
4. What local language is required when "English and local language" is selected?
5. Which Jira fields represent SAP module/workstream, implementation/testing phase, transport/request ID, and environment?
6. Should milestones come from Jira epics, versions/releases, or both?
7. What sprint should be considered the "upcoming sprint" if multiple boards are present?
8. What due-date or aging thresholds should determine Amber status?
9. How is carry-over defined: issue still open from the prior sprint or issue moved after sprint completion?
10. How is velocity measured: completed issue count or completed story points?
11. What is the intended weekly local run time and time zone?
12. Are Jira rate limits or API constraints known for the account?
13. Which Markdown output filename convention is preferred?
