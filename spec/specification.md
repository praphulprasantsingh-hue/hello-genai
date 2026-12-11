# Feature Specification: Jira/Confluence Weekly Status Report Generator

> Governed by: `./constitution.md`

**Feature Branch**: `001-weekly-status-report`
**Created**: 2026-12-11
**Status**: Draft
**Input**: User description: Build a local, review-first application that creates weekly stakeholder status reports from Jira and Confluence data for a five-person SAP Brownfield implementation team.

## Scope Baseline *(mandatory)*

- **Discovery method**: Reviewed `project_spec.md` and `spec/constitution.md`, including functional requirements, report format, data mapping, security constraints, error handling, acceptance criteria, and open questions.
- **Total items discovered**: 13 specification sections
- **Items in scope**: 13 specification sections. All sections apply to the initial release, with the exception of automatic distribution, which is explicitly excluded.

---

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Generate a Weekly Status Report (Priority: P1)

A Scrum Master configures the Jira scope and reporting period, starts report generation, and receives a Markdown draft containing completed work, active work, planned work, risks, blockers, milestones, KPIs, and data-quality warnings.

**Why this priority**: Report generation is the primary user outcome and the minimum viable product.

**Independent Test**: Configure a valid Jira source with representative issues, generate a report for one reporting period, and verify that every required report section is present and sourced from the configured data.

**Acceptance Scenarios**:

1. **Given** valid Jira configuration and accessible Jira data, **When** the Scrum Master generates a report, **Then** a Markdown draft is created for the configured reporting period.
2. **Given** Jira data contains completed, active, planned, blocked, risk, and milestone records, **When** the report is generated, **Then** each record appears in the appropriate report section.
3. **Given** the Jira source is unavailable, **When** report generation starts, **Then** generation stops or marks affected sections unavailable without presenting fabricated metrics.
4. **Given** a report has been generated, **When** the Scrum Master reviews it, **Then** the report includes generation metadata, Jira scope, reporting period, warnings, and configuration version.

---

### User Story 2 - Review and Validate Report Content (Priority: P1)

A stakeholder reviews a generated report before distribution, checks that source links and missing-data labels are correct, and copies or exports the approved Markdown without automatic publication.

**Why this priority**: Human review is a mandatory safeguard and prevents inaccurate reports from being distributed.

**Independent Test**: Generate a report containing complete and incomplete records, review it, and verify source links, missing-value labels, warnings, and manual export behavior.

**Acceptance Scenarios**:

1. **Given** an issue has a Jira key, **When** it appears in the report, **Then** it includes a direct Jira issue link.
2. **Given** a field is missing, **When** the report renders that field, **Then** it displays `Not set` rather than an inferred value.
3. **Given** an issue has no assignee, **When** it appears in the report, **Then** it displays `Unassigned`.
4. **Given** a report is ready, **When** the user chooses to copy or export it, **Then** no automatic email, publication, or external distribution occurs.

---

### User Story 3 - Configure Jira Scope and Reporting Rules (Priority: P1)

A Scrum Master supplies Jira connection details, project and board scope, issue types, custom JQL, field mappings, reporting period, team rules, thresholds, and output settings.

**Why this priority**: Accurate scope and configuration determine whether report results are relevant and trustworthy.

**Independent Test**: Supply valid and invalid configuration values, validate them, and verify that valid settings are applied while invalid settings produce actionable errors.

**Acceptance Scenarios**:

1. **Given** required configuration is missing, **When** the application starts, **Then** it identifies each missing value without exposing credentials.
2. **Given** a custom JQL query is valid, **When** configuration is validated, **Then** the query is accepted for issue retrieval.
3. **Given** a custom JQL query is invalid, **When** configuration is validated, **Then** the error identifies the failed query without exposing authorization details.
4. **Given** the reporting period is not explicitly configured, **When** a report is generated, **Then** the previous seven calendar days are used in the configured time zone.

---

### User Story 4 - Identify Delivery Risks and Blockers (Priority: P2)

A Scrum Master reviews impediments, overdue work, blocked dependencies, aging risks, and milestones so that the report highlights delivery threats accurately.

**Why this priority**: Risk and blocker visibility supports steering decisions and prevents hidden delivery concerns.

**Independent Test**: Use test issues representing red, amber, and green conditions, including impediments and blocked relationships, then verify classification and report placement.

**Acceptance Scenarios**:

1. **Given** a critical or high-priority overdue blocker exists, **When** RAG status is calculated, **Then** the overall status is `Red`.
2. **Given** an aging risk or approaching due date exists without a red condition, **When** RAG status is calculated, **Then** the overall status is `Amber`.
3. **Given** no red or amber condition exists, **When** RAG status is calculated, **Then** the overall status is `Green`.
4. **Given** required risk data is unavailable, **When** RAG status is calculated, **Then** the affected status is not inferred or displayed as a false green result.

---

### User Story 5 - Track Milestones and Delivery KPIs (Priority: P2)

A Scrum Master reviews milestone health and the initial KPI set using Jira-backed values and the source reporting period or sprint.

**Why this priority**: Stakeholders need a concise view of delivery health and trend information.

**Independent Test**: Generate reports with milestone and KPI fixtures for success, missed dates, missing data, and different sprint scopes, then verify calculations and labels.

**Acceptance Scenarios**:

1. **Given** a milestone has a target date and progress data, **When** the report is generated, **Then** the milestone shows its name, target date, status, RAG state, source link, and supported completion percentage.
2. **Given** milestone fields are missing, **When** the report renders them, **Then** each missing field displays `Not set`.
3. **Given** KPI values are calculated, **When** they appear in the report, **Then** each value identifies its source period or sprint.
4. **Given** KPI source data is unavailable, **When** the report renders the KPI, **Then** it is marked unavailable rather than shown as zero.

---

### User Story 6 - Schedule or Run Reports Locally (Priority: P3)

A Scrum Master runs the report manually or uses a local weekly schedule to create a draft for later review.

**Why this priority**: Local execution supports the initial release and reduces manual preparation without requiring automatic distribution.

**Independent Test**: Run report generation manually and configure a weekly local schedule, then verify that both produce equivalent draft reports.

**Acceptance Scenarios**:

1. **Given** the application is configured, **When** the Scrum Master starts a manual report run, **Then** a draft is created in the configured output directory.
2. **Given** a weekly schedule is configured, **When** the scheduled time occurs, **Then** a draft is generated without publishing it.
3. **Given** a scheduled run fails, **When** the failure is recorded, **Then** the user receives a clear, non-sensitive error and no misleading success result.

---

### Edge Cases

- What happens when multiple projects or boards return the same issue key?
- How are issues handled when Jira returns partial fields or incomplete API responses?
- What happens when a Jira issue has no assignee, due date, priority, sprint, or SAP custom field?
- How are issues classified when their status category changes during the reporting period?
- What happens when no issues match the reporting scope?
- How are duplicate planned items from the next-seven-days and upcoming-sprint views handled?
- What happens when a milestone comes from an unsupported source or has no target date?
- How are authentication failures, invalid URLs, network failures, API rate limits, and timeouts distinguished?
- What happens when Confluence data is unavailable but Jira data is complete?
- How are Markdown special characters and Jira links safely rendered?

## Use Cases *(mandatory)*

### UC-001: Configure the Reporting Source

- **Actor:** Scrum Master
- **Preconditions:** The application is available and the user has Jira credentials and reporting scope details.
- **Trigger:** The user opens configuration.
- **Main flow:** The user supplies Jira connection details, project and board scope, issue types, JQL, field mappings, reporting period, team rules, RAG thresholds, and output settings. The system validates the values and confirms readiness.
- **Alternate flow:** Invalid or missing values are shown with actionable, non-sensitive messages.
- **Postconditions:** A validated configuration is available for report generation.

### UC-002: Generate a Weekly Report

- **Actor:** Scrum Master
- **Preconditions:** A valid configuration exists and required Jira data is available.
- **Trigger:** The user starts manual generation or a local weekly schedule runs.
- **Main flow:** The system retrieves Jira data, normalizes and deduplicates issues, calculates KPIs and RAG status, renders the Markdown report, records provenance, and saves a draft.
- **Alternate flow:** A source fails or returns partial data; the system stops generation when required data is unavailable or marks affected sections as unavailable.
- **Postconditions:** A reviewable draft and associated report metadata exist.

### UC-003: Review a Report

- **Actor:** Scrum Master or stakeholder
- **Preconditions:** A report draft exists.
- **Trigger:** The user opens the report review screen.
- **Main flow:** The user reviews report metadata, summaries, issue lists, warnings, source links, and missing-data labels. The user copies or exports the approved Markdown.
- **Alternate flow:** The user identifies inaccurate or incomplete data and returns to configuration or report generation.
- **Postconditions:** The report is reviewed locally without automatic distribution.

### UC-004: Investigate Data Quality

- **Actor:** Scrum Master
- **Preconditions:** A report contains warnings or unavailable sections.
- **Trigger:** The user opens the data-quality view.
- **Main flow:** The user sees affected sections, missing fields, failed sources, partial responses, and configuration-related issues. The user updates configuration or retries after correcting the source.
- **Alternate flow:** No data-quality exceptions exist; the system shows a clean status.
- **Postconditions:** The user understands which report content is complete, partial, unavailable, or absent.

### UC-005: Review Historical Reports

- **Actor:** Scrum Master or stakeholder
- **Preconditions:** One or more reports have been generated.
- **Trigger:** The user opens the report history.
- **Main flow:** The user filters reports by date and status, opens a prior draft, and reviews its stored metadata and content.
- **Alternate flow:** No reports exist; the system shows an empty state with a prompt to generate the first report.
- **Postconditions:** A historical report is available for review without regenerating it.

## API Endpoints *(mandatory)*

The API uses a JSON request and response format for application data. Markdown content is returned as text only from the dedicated export endpoint.

### Configuration

- **GET /api/configuration**: Returns the active non-sensitive configuration and validation status.
  - **Response data:** Jira scope, reporting period, team rules, field mappings, RAG thresholds, output settings, configuration version, validation warnings.
- **PUT /api/configuration**: Replaces the active non-sensitive configuration.
  - **Request data:** Jira scope, reporting period, team rules, field mappings, RAG thresholds, output settings.
  - **Response data:** Saved configuration, validation status, warnings, configuration version.
- **POST /api/configuration/validate**: Validates configuration and Jira connectivity without generating a report.
  - **Request data:** Configuration values to validate.
  - **Response data:** Validation result, field-level errors, Jira connectivity status, JQL validation result.

### Report Generation and Review

- **POST /api/reports/generate**: Starts a report generation request.
  - **Request data:** Optional configuration version and reporting-period override.
  - **Response data:** Report identifier, status, generation timestamp, warnings, and source availability.
- **GET /api/reports**: Lists generated reports.
  - **Query data:** Optional date range, status, and pagination values.
  - **Response data:** Report identifier, period, generation timestamp, status, RAG status, warnings, and configuration version.
- **GET /api/reports/{reportId}**: Returns a report and its structured review data.
  - **Response data:** Metadata, executive summary, KPI values, completed work, in-progress work, planned work, risks, blockers, milestones, workload, data-quality exceptions, and report status.
- **GET /api/reports/{reportId}/markdown**: Returns the report Markdown for copy or download.
  - **Response data:** Markdown text, report identifier, generation timestamp, and content type.
- **POST /api/reports/{reportId}/review**: Records a human review decision.
  - **Request data:** Review status, reviewer identifier or display label, optional review notes.
  - **Response data:** Review status, timestamp, and report identifier.

### Data Quality and Source Status

- **GET /api/sources/status**: Returns the current Jira and Confluence source status.
  - **Response data:** Source name, connectivity status, authentication status, last checked timestamp, rate-limit status, and non-sensitive error summary.
- **GET /api/reports/{reportId}/exceptions**: Lists data-quality exceptions associated with a report.
  - **Response data:** Exception type, affected section, source, missing field, partial-response detail, timestamp, and resolution status.
- **POST /api/reports/{reportId}/retry**: Retries report generation after a recoverable source failure.
  - **Request data:** Optional list of sources to retry.
  - **Response data:** New generation request identifier, status, and warnings.

### Health

- **GET /api/health**: Returns application readiness without exposing credentials or internal configuration.
  - **Response data:** Application status, database status, and timestamp.

## UI Screens *(mandatory)*

### Screen 1: Dashboard

- **Purpose:** Provide a concise overview of report readiness and recent activity.
- **Visible information:** Current configuration status, Jira and Confluence source status, latest report, latest report status, recent report list, and primary Generate Report action.
- **User actions:** Generate a report, open a recent report, review source status, and navigate to configuration.
- **Empty state:** Explain that configuration is required before the first report can be generated.

### Screen 2: Configuration

- **Purpose:** Capture and validate report scope and calculation rules.
- **Visible information:** Jira base URL, project and board scope, issue types, custom JQL, reporting period, team rules, SAP field mappings, RAG thresholds, output directory, and configuration version.
- **User actions:** Edit values, validate configuration, save configuration, and restore the previous saved configuration.
- **Validation:** Show field-level errors and a non-sensitive Jira connectivity or JQL result.
- **Privacy:** Never display credentials or authorization headers.

### Screen 3: Report Generation

- **Purpose:** Start report generation and show progress and source availability.
- **Visible information:** Selected reporting period, configuration version, source status, generation progress, warnings, and partial-data notices.
- **User actions:** Start generation, cancel a pending generation, retry a recoverable failure, and open the completed report.
- **Failure state:** Explain which required source failed and prevent a false success message.

### Screen 4: Report Review

- **Purpose:** Review the complete report before distribution.
- **Visible information:** Report metadata, Executive Summary, RAG and KPI Summary, Completed This Week, Work in Progress, Planned Next Week, Risks and Issues, Blockers and Dependencies, Milestones, Team Workload, and Data Quality / Exceptions.
- **User actions:** Navigate sections, open source links, copy Markdown, download Markdown, add review notes, and mark the report as reviewed or needs correction.
- **Missing data:** Display `Not set`, `Unassigned`, unavailable, partial, or no-data labels as applicable.

### Screen 5: Data Quality

- **Purpose:** Explain incomplete or unavailable report data.
- **Visible information:** Exception category, affected report section, source, missing field, partial-response details, resolution status, and timestamp.
- **User actions:** Filter exceptions, open the related source record when available, retry generation, and navigate to configuration.
- **Empty state:** Show that no data-quality exceptions were detected.

### Screen 6: Report History

- **Purpose:** Locate and review previously generated reports.
- **Visible information:** Reporting period, generation timestamp, RAG status, review status, warnings, configuration version, and source availability.
- **User actions:** Filter, open, copy, download, and compare report metadata.
- **Empty state:** Explain that no reports have been generated.

## Data Model *(mandatory)*

### Configuration

- **Purpose:** Stores non-sensitive settings used to generate reports.
- **Fields:** identifier, name, Jira base URL, project keys, board or sprint identifiers, issue types, custom JQL, reporting-period rule, time zone, team rules, SAP field mappings, RAG thresholds, output directory, version, active status, created timestamp, updated timestamp.
- **Relationships:** Has many reports; has many configuration revisions.
- **Constraints:** Credentials are not stored. A single active configuration is allowed.

### ConfigurationRevision

- **Purpose:** Preserves the history and provenance of non-sensitive configuration changes.
- **Fields:** identifier, configuration identifier, version, configuration snapshot, changed-by label, change reason, created timestamp.
- **Relationships:** Belongs to one configuration.
- **Constraints:** A configuration revision is immutable after creation and contains no credentials.

### Report

- **Purpose:** Represents one generated draft and its provenance.
- **Fields:** identifier, configuration identifier, reporting-period start, reporting-period end, generation timestamp, status, RAG status, source availability, warning status, review status, reviewer label, review timestamp, review notes, Markdown content, created timestamp, updated timestamp.
- **Relationships:** Belongs to one configuration; has many report issues, report milestones, KPI values, data-quality exceptions, and source snapshots.
- **Constraints:** A report has a stable identifier and immutable source metadata after generation.

### Issue

- **Purpose:** Stores normalized Jira issue data used for report generation.
- **Fields:** identifier, Jira issue key, Jira URL, title, issue type, status category, assignee name, priority, created timestamp, resolution timestamp, due date, age, labels, sprint name, blocked state, SAP module/workstream, implementation/testing phase, transport/request ID, environment, source retrieval timestamp.
- **Relationships:** Belongs to one or more reports through report-issue records; may link to a blocker source issue.
- **Constraints:** Jira issue key is unique within the configured Jira source; missing values remain explicit rather than inferred.

### ReportIssue

- **Purpose:** Captures how a normalized issue appears in a report.
- **Fields:** report identifier, issue identifier, report section, inclusion reason, sort position, source status, created timestamp.
- **Relationships:** Belongs to one report and one issue.
- **Constraints:** A report and issue pair is unique per report section.

### Sprint

- **Purpose:** Stores sprint metadata used for planning and carry-over context.
- **Fields:** identifier, Jira sprint identifier, name, start date, end date, state, board identifier, source URL, retrieved timestamp.
- **Relationships:** Has many issues; may be referenced by report KPI values.
- **Constraints:** Sprint identifiers are unique within the configured Jira source.

### Milestone

- **Purpose:** Stores a Jira-backed delivery milestone.
- **Fields:** identifier, source type, source identifier, name, target date, status or progress, RAG status, source URL, completion percentage, retrieved timestamp.
- **Relationships:** May belong to one report through report-milestone records.
- **Constraints:** Missing target date or progress remains explicit; source precedence follows configuration.

### ReportMilestone

- **Purpose:** Captures how a milestone appears in a report.
- **Fields:** report identifier, milestone identifier, report section, inclusion reason, sort position, source status, created timestamp.
- **Relationships:** Belongs to one report and one milestone.
- **Constraints:** A report and milestone pair is unique.

### KPIValue

- **Purpose:** Stores a calculated KPI and its source context.
- **Fields:** identifier, report identifier, KPI type, value, availability status, source period, sprint identifier, calculation timestamp, calculation rule version.
- **Relationships:** Belongs to one report and optionally one sprint.
- **Constraints:** An unavailable KPI does not store a numeric zero as a substitute.

### DataQualityException

- **Purpose:** Records missing, partial, unavailable, or invalid data affecting report quality.
- **Fields:** identifier, report identifier, exception type, affected section, source type, source identifier, field name, message, severity, resolution status, detected timestamp, resolved timestamp.
- **Relationships:** Belongs to one report.
- **Constraints:** Messages must not contain credentials or authorization details.

### SourceSnapshot

- **Purpose:** Records the state and provenance of a Jira or Confluence retrieval.
- **Fields:** identifier, report identifier, source type, source URL, request identifier, response status, retrieval start, retrieval end, partial-data status, record count, warning summary.
- **Relationships:** Belongs to one report.
- **Constraints:** Authorization headers and tokens are never stored.

## Requirements *(mandatory)*

### Functional Requirements

- **REQ-001**: The system MUST authenticate to Jira using an API token or personal access token stored outside source control.
- **REQ-002**: The system MUST support Jira REST API retrieval for configured projects, boards, sprints, issues, epics, versions, and configured custom fields.
- **REQ-003**: The system MUST validate Jira base URL, project keys, issue types, reporting period, team rules, field mappings, output directory, and other required configuration at startup.
- **REQ-004**: The system MUST return clear, non-sensitive errors for authentication, connectivity, invalid URL, invalid project, invalid JQL, rate-limit, timeout, and partial-response failures.
- **REQ-005**: The system MUST default the reporting period to the previous seven calendar days using an explicit start and end timestamp in the configured time zone.
- **REQ-006**: The system MUST include Epic, Story, Task, Bug, and Impediment issue types unless a valid configuration override excludes them.
- **REQ-007**: The system MUST classify issues using Jira status categories as To Do, In Progress, or Done and MUST NOT treat an issue as done unless Jira reports the Done category.
- **REQ-008**: The system MUST retrieve issues that entered the Done status category during the reporting period and display them in Completed This Week.
- **REQ-009**: The system MUST retrieve issues currently in the In Progress status category and display them in Work in Progress.
- **REQ-010**: The system MUST combine issues due within the next seven calendar days with issues assigned to the upcoming sprint for Planned Next Week.
- **REQ-011**: The system MUST deduplicate planned work by issue key and sort it by due date, priority, and issue key.
- **REQ-012**: The system MUST identify risks primarily from Impediment issue types and may include configured priority, due-date, label, flag, or custom-field sources.
- **REQ-013**: The system MUST identify blockers from dedicated Impediment issues and supported Jira flags or blocker relationships.
- **REQ-014**: The system MUST retrieve configured milestones from Jira epics or versions/releases and preserve the configured source.
- **REQ-015**: The system MUST calculate completed items, in-progress items, blocked item count, carry-over count, velocity, and aging-risk count from normalized Jira issue data.
- **REQ-016**: The system MUST calculate RAG status using configurable thresholds, with Red for a critical or high overdue blocker or missed delivery milestone, Amber for warning or aging risks, and Green when no red or amber condition is met.
- **REQ-017**: The system MUST NOT infer a RAG label when required source data is missing.
- **REQ-018**: The system MUST display Jira assignee names and MUST show `Unassigned` when no assignee is available.
- **REQ-019**: The system MUST NOT expose Jira account IDs, email addresses, personal contact details, authorization headers, or credentials in reports or logs.
- **REQ-020**: The system MUST include a direct Jira issue link for every issue with a Jira key.
- **REQ-021**: The system MUST include direct Jira links for milestone and sprint references when a Jira URL is available.
- **REQ-022**: The system MUST render unknown or missing fields as `Not set` and MUST NOT fabricate estimates, dates, completion states, or SAP-specific values.
- **REQ-023**: The system MUST deduplicate issues by Jira key across projects, boards, and retrieval sources.
- **REQ-024**: The system MUST accept custom JQL, validate it through Jira or a local preview run, and identify failed query syntax.
- **REQ-025**: The system MUST generate a Markdown draft containing the ordered sections Executive Summary, RAG and KPI Summary, Completed This Week, Work in Progress, Planned Next Week, Risks and Issues, Blockers and Dependencies, Milestones, Team Workload, and Data Quality / Exceptions.
- **REQ-026**: The system MUST include report metadata for reporting period, team, Jira scope, generation timestamp, data source, configuration version, and warning or partial-data status.
- **REQ-027**: The system MUST show Team Workload as Jira assignee names and issue counts only, without estimating capacity or availability.
- **REQ-028**: The system MUST produce English output for the initial release.
- **REQ-029**: The system MUST generate reports manually and support a local weekly schedule.
- **REQ-030**: The system MUST store drafts in the configured output directory and MUST NOT publish, email, or distribute reports automatically.
- **REQ-031**: The system MUST preserve report provenance, including source period, Jira scope, generation time, configuration version, and data-quality status.
- **REQ-032**: The system MUST allow a user to copy or export a reviewed Markdown draft.
- **REQ-033**: The system MUST retrieve and map Confluence content only for configured report inputs and MUST surface unavailable Confluence data without affecting Jira-backed sections unless explicitly configured as required.
- **REQ-034**: The system MUST distinguish complete, partial, unavailable, and no-data states for each report section.
- **REQ-035**: The system MUST stop draft generation for failed required data retrieval or clearly mark the affected sections unavailable.
- **REQ-036**: The system MUST preserve locally configured non-sensitive settings separately from credentials.
- **REQ-037**: The system MUST restrict report output permissions according to local organizational policy.
- **REQ-038**: The system MUST record Jira request IDs or response status codes for diagnostics instead of authorization headers or tokens.
- **REQ-039**: The system MUST escape Markdown-sensitive content and generate valid Jira links.
- **REQ-040**: The system MUST allow configured SAP module/workstream, implementation/testing phase, transport/request ID, and environment values to be mapped from Jira fields without inventing values.
- **REQ-041**: The system MUST include issue key, title, Jira link, assignee, issue type, priority, SAP fields, and supported completion information in Completed This Week.
- **REQ-042**: The system MUST include issue key, title, Jira link, assignee, priority, due date, age, SAP fields, and blocked state in Work in Progress.
- **REQ-043**: The system MUST include assignee, sprint name, due date, and relevant SAP fields in Planned Next Week.
- **REQ-044**: The system MUST include issue key, title, priority, assignee, due date, age, labels, summary, and Jira link in Risks and Issues.
- **REQ-045**: The system MUST include issue key, title, priority, assignee, age, due date, and linked source issue when available in Blockers and Dependencies.
- **REQ-046**: The system MUST include milestone name, target date, current status or progress, RAG status, linked Jira source, and supported completion percentage in Milestones.
- **REQ-047**: The system MUST include source period or sprint context with every KPI value.
- **REQ-048**: The system MUST provide deterministic report output for identical inputs and configuration.
- **REQ-049**: The system MUST support a local configuration file containing no credentials.
- **REQ-050**: The system MUST make no automatic changes to Jira or Confluence records.

### Clarifications

- **REQ-051**: The system MUST determine the source and scope of Confluence content for report generation. [NEEDS CLARIFICATION: Which Confluence spaces, pages, or data should contribute to reports, and are Confluence records required or optional?]
- **REQ-052**: The system MUST define milestone source precedence when both Jira epics and versions/releases are configured. [NEEDS CLARIFICATION: Should milestones come from epics, versions/releases, or both, and which source takes precedence?]
- **REQ-053**: The system MUST apply a specific carry-over and velocity definition. [NEEDS CLARIFICATION: Is carry-over based on an issue remaining open from the prior sprint, and is velocity based on completed issue count or completed story points?]

### Key Entities

- **Report**: A generated weekly draft with reporting period, scope, metadata, sections, warnings, and provenance.
- **Issue**: A normalized Jira item with key, title, status category, assignee, issue type, priority, dates, labels, sprint, blocker state, and mapped SAP fields.
- **Sprint**: A Jira sprint with name, dates, status, and associated issues.
- **Milestone**: A delivery milestone sourced from a Jira epic or version/release with target date, progress, RAG status, and source link.
- **Risk or Impediment**: A Jira issue or configured source that represents a delivery risk or blocker.
- **KPI**: A calculated metric with value, source period or sprint, calculation state, and availability status.
- **Configuration**: Non-sensitive project scope, field mappings, thresholds, reporting period, team rules, and output settings.
- **Data Quality Exception**: A missing field, partial response, failed source, or unsupported mapping that affects report completeness.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: A Scrum Master can configure the application and generate a complete Markdown draft in under five minutes for a normal reporting period.
- **SC-002**: 100% of generated issue references include a valid source link when a source URL is available.
- **SC-003**: 100% of missing fields are labeled `Not set`, and 100% of missing assignees are labeled `Unassigned`.
- **SC-004**: 100% of duplicate issue keys across configured sources are represented once in each applicable report section.
- **SC-005**: At least 95% of report-generation attempts complete successfully when all configured sources are available.
- **SC-006**: 100% of authentication failures, invalid JQL queries, unavailable sources, and partial responses produce a visible, non-sensitive result.
- **SC-007**: 100% of unavailable KPI values are marked unavailable rather than displayed as zero.
- **SC-008**: A stakeholder can review, copy, or export a report without any automatic external distribution.
- **SC-009**: The initial test suite covers every required report section and all critical edge cases listed in the specification.
- **SC-010**: The report can be generated for an empty reporting period without fabricated records or misleading zero-valued metrics.
- **SC-011**: Users can identify the reporting period, team, Jira scope, generation time, data source, configuration version, and warning state from every report.
- **SC-012**: No credentials or personal contact details appear in reports, logs, test fixtures, or exported artifacts during acceptance testing.
