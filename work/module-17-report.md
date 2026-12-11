# Module 17 Completion Report

## Specification Contents

# Feature Specification: Jira Weekly Status Report Generator

> Governed by: `./constitution.md`

**Feature Branch**: `001-weekly-status-report`
**Created**: 2026-12-11
**Status**: Draft
**Input**: User description: Build a local, review-first application that creates weekly stakeholder status reports from Jira data for a five-person SAP Brownfield implementation team.

## Scope Baseline *(mandatory)*

- **Discovery method**: Reviewed `project_spec.md` and `spec/constitution.md`, including functional requirements, report format, data mapping, security constraints, error handling, acceptance criteria, and open questions.
- **Total items discovered**: 13 specification sections
- **Items in scope**: 13 specification sections. All sections apply to the initial release, with the exception of automatic distribution and Confluence integration, which are explicitly excluded.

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
- How are Markdown special characters and Jira links safely rendered?

## Scope Decisions *(mandatory)*

- **Runtime:** The prototype uses Node.js 26.15.0 LTS, TypeScript 5, React 18.3, Vite 5, Express 4, PostgreSQL 15, Docker, and Docker Compose.
- **Confluence:** Confluence integration is out of scope for this prototype. Jira is the only report source.
- **Authentication:** The prototype is single-user and local-only. It does not provide application-user login or role-based authorization.
- **Credential setup:** Jira credentials are supplied through environment variables and validated at startup. Credential entry, rotation, and secrets-manager integration are out of scope.
- **Localization:** English-only output is in scope. Local-language output is out of scope.
- **User authentication:** Application authentication and authorization are out of scope because the prototype runs only on a trusted local machine.
- **Database retention:** Reports and source snapshots are retained until the local user deletes them. Automated retention, archival, and anonymization are out of scope.
- **Accessibility:** Core keyboard operability and semantic labels are required; formal accessibility certification and comprehensive responsive-layout testing are out of scope.
- **Performance:** The prototype targets up to 2,000 Jira issues per report and one active report-generation run at a time. Formal load testing and multi-user concurrency are out of scope.
- **Advanced API behavior:** OAuth, API versioning, cross-origin support, asynchronous job queues, and distributed cancellation are out of scope.

## Prototype Decisions *(mandatory)*

### Reporting Rules

- **Reporting period:** Use `[start midnight, end midnight)` in the configured time zone. Scheduled runs use the same rule.
- **Upcoming sprint:** Use the earliest configured sprint that has not ended for each configured board. If no upcoming sprint exists, omit planned-sprint items and mark that source as no-data.
- **Carry-over:** Count an issue that was incomplete when its configured active sprint closed and remains incomplete in the next configured sprint.
- **Velocity:** Count issues that entered the Done status category during the selected sprint. Missing story points do not affect this metric.
- **RAG thresholds:** Red is an overdue critical/high blocker of at least one day or a missed milestone. Amber is an issue due within three days, overdue by less than one day, or older than the configured aging threshold. Green applies otherwise. Evaluate Red, then Amber, then Green.
- **Milestones:** Use Jira epics only. Duplicate epic identifiers are deduplicated by Jira issue key.
- **SAP field mappings:** Store a Jira custom-field ID and expected type for each SAP field. Validate IDs and types before saving configuration.
- **Team membership:** Configure Jira assignee identities for the five team members. Issues assigned outside the team are excluded from team workload but remain visible in other report sections.

### Authentication and Data Handling

- **Application access:** The prototype is local-only and assumes the host user is trusted. No application login or role model is provided.
- **Credentials:** Read Jira credentials from environment variables. The UI never displays or edits credentials.
- **Data retention:** Keep reports and source snapshots until the local user deletes them. Automated archival and anonymization are out of scope.
- **Reproducibility:** Store an immutable normalized Jira snapshot containing all fields needed to reproduce the report.
- **Configuration versions:** A report references the immutable configuration revision active at generation time. Existing reports are not changed when configuration changes.

### Review, Export, and Scheduling

- **Review workflow:** Report states are Draft, Needs Correction, and Reviewed. A trusted local user may change states; review is required before export.
- **Export:** Export as UTF-8 Markdown with the filename `<report-period>-<report-id>.md`. Existing files are not overwritten without explicit confirmation.
- **Schedule:** Run weekly at the configured local time and time zone. One generation may run at a time; missed runs are recorded and not automatically replayed. A failed run is retried once, then reported as failed.

### API Contract

- **Responses:** Use a stable JSON envelope containing `data`, `warnings`, and `requestId`.
- **Errors:** Use a stable error object containing `code`, `message`, `field`, and `requestId`. Error messages do not expose credentials or internal details.
- **Status codes:** Use `200` for successful reads, `201` for created resources, `202` for accepted generation requests, `400` for invalid input, `401`/`403` for authentication/authorization failures, `404` for missing resources, `409` for conflicting state, `422` for validation failures, and `500`/`502`/`503` for server or source failures.
- **Pagination:** List endpoints use `page`, `pageSize`, `totalItems`, and `totalPages`.
- **Generation lifecycle:** Generation states are Queued, Running, Completed, Failed, and Cancelled. Cancellation is supported only while a run is Queued or Running.
- **Idempotency:** Repeating a generation request with the same idempotency key returns the existing generation result; the key is valid for 24 hours.

### UI and Quality

- **Accessibility:** Use semantic labels, keyboard-operable controls, visible focus, and announced status/error changes.
- **Responsive behavior:** Support desktop and standard tablet widths; mobile-specific layouts are out of scope.
- **Scale:** Support up to 2,000 Jira issues per report, a 30-second source request timeout, and one active generation at a time.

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
  - **Request data:** Review status, optional review notes.
  - **Response data:** Review status, timestamp, and report identifier.

### Data Quality and Source Status

- **GET /api/sources/status**: Returns the current Jira source status.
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
- **Visible information:** Current configuration status, Jira source status, latest report, latest report status, recent report list, and primary Generate Report action.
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
- **User actions:** Navigate sections, open source links, copy Markdown, download Markdown, add review notes, and mark the report as reviewed or needs correction. Export is disabled until the report is Reviewed.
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
- **Constraints:** Credentials are not stored. A single active configuration is allowed. Jira field mappings are stored as named keys with Jira custom-field IDs and expected field types.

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

- **Purpose:** Records the state and provenance of a Jira retrieval.
- **Fields:** identifier, report identifier, source type, source URL, request identifier, response status, retrieval start, retrieval end, partial-data status, record count, normalized-data snapshot, warning summary.
- **Relationships:** Belongs to one report.
- **Constraints:** Authorization headers and tokens are never stored. The normalized snapshot contains only the fields needed to reproduce the report and is immutable after creation.

## Requirements *(mandatory)*

### Functional Requirements

- **REQ-001**: The system MUST authenticate to Jira using an API token or personal access token supplied through environment variables and stored outside source control.
- **REQ-002**: The system MUST support Jira REST API retrieval for configured projects, boards, sprints, issues, epics, versions, and configured custom fields.
- **REQ-003**: The system MUST validate Jira base URL, project keys, issue types, reporting period, team rules, field mappings, output directory, and other required configuration at startup.
- **REQ-004**: The system MUST return clear, non-sensitive errors for authentication, connectivity, invalid URL, invalid project, invalid JQL, rate-limit, timeout, and partial-response failures.
- **REQ-005**: The system MUST default the reporting period to the previous seven calendar days using a half-open interval `[start, end)` measured from local midnight in the configured time zone, with daylight-saving transitions handled by the configured time zone.
- **REQ-006**: The system MUST include Epic, Story, Task, Bug, and Impediment issue types unless a valid configuration override excludes them.
- **REQ-007**: The system MUST classify issues using Jira status categories as To Do, In Progress, or Done and MUST NOT treat an issue as done unless Jira reports the Done category.
- **REQ-008**: The system MUST retrieve issues that entered the Done status category during the reporting period and display them in Completed This Week.
- **REQ-009**: The system MUST retrieve issues currently in the In Progress status category and display them in Work in Progress.
- **REQ-010**: The system MUST combine issues due within the next seven calendar days with issues assigned to the configured upcoming sprint for Planned Next Week. When multiple boards are configured, the system MUST select the upcoming sprint for each board and deduplicate the combined result by issue key.
- **REQ-011**: The system MUST deduplicate planned work by issue key and sort it by due date, priority, and issue key.
- **REQ-012**: The system MUST identify risks primarily from Impediment issue types and may include configured priority, due-date, label, flag, or custom-field sources.
- **REQ-013**: The system MUST identify blockers from dedicated Impediment issues and supported Jira flags or blocker relationships.
- **REQ-014**: The system MUST retrieve milestones from Jira epics and preserve the epic source.
- **REQ-015**: The system MUST calculate completed items, in-progress items, blocked item count, carry-over count, velocity, and aging-risk count from normalized Jira issue data. Carry-over MUST count issues that were in a configured active sprint at its close and remain incomplete at the start of the next configured sprint. Velocity MUST be the count of issues that entered the Done status category during the selected sprint.
- **REQ-016**: The system MUST calculate RAG status using configurable thresholds. Red MUST apply when a critical or high-priority blocker is overdue by one or more days or a milestone is missed. Amber MUST apply when an issue is due within three calendar days, is overdue by less than one day, or exceeds the configured aging threshold. Green MUST apply when no red or amber condition exists. Rule precedence MUST be Red, then Amber, then Green.
- **REQ-017**: The system MUST NOT infer a RAG label when required source data is missing.
- **REQ-018**: The system MUST display Jira assignee names and MUST show `Unassigned` when no assignee is available.
- **REQ-019**: The system MUST NOT expose Jira account IDs, email addresses, personal contact details, authorization headers, or credentials in reports or logs.
- **REQ-020**: The system MUST include a direct Jira issue link for every issue with a Jira key.
- **REQ-021**: The system MUST include direct Jira links for milestone and sprint references when a Jira URL is available.
- **REQ-022**: The system MUST render unknown or missing fields as `Not set` and MUST NOT fabricate estimates, dates, completion states, or SAP-specific values.
- **REQ-023**: The system MUST deduplicate issues by Jira key across projects and boards. The prototype supports one Jira instance; a Jira instance identifier is not part of the deduplication key.
- **REQ-024**: The system MUST accept custom JQL, validate it through Jira or a local preview run, and identify failed query syntax.
- **REQ-025**: The system MUST generate a Markdown draft containing the ordered sections Executive Summary, RAG and KPI Summary, Completed This Week, Work in Progress, Planned Next Week, Risks and Issues, Blockers and Dependencies, Milestones, Team Workload, and Data Quality / Exceptions.
- **REQ-026**: The system MUST include report metadata for reporting period, team, Jira scope, generation timestamp, data source, configuration version, and warning or partial-data status.
- **REQ-027**: The system MUST show Team Workload as Jira assignee names and issue counts only, without estimating capacity or availability.
- **REQ-028**: The system MUST produce English output for the initial release.
- **REQ-029**: The system MUST generate reports manually and support a local weekly schedule.
- **REQ-030**: The system MUST store drafts in the configured output directory and MUST NOT publish, email, or distribute reports automatically.
- **REQ-031**: The system MUST preserve report provenance, including source period, Jira scope, generation time, configuration version, and data-quality status.
- **REQ-032**: The system MUST allow a user to copy or export a reviewed Markdown draft as UTF-8 with a deterministic filename.
- **REQ-033**: The system MUST NOT retrieve or render Confluence content in this prototype.
- **REQ-034**: The system MUST distinguish complete, partial, unavailable, and no-data states for each report section. A complete section has all required source data; partial has some required data missing; unavailable means the required source failed; no-data means the source succeeded but returned no matching records.
- **REQ-035**: The system MUST stop draft generation when Jira retrieval required for a report fails. Optional section enrichment failures MUST produce a partial report with the affected section marked unavailable.
- **REQ-036**: The system MUST preserve locally configured non-sensitive settings separately from credentials.
- **REQ-037**: The system MUST create report output with permissions restricted to the local user.
- **REQ-038**: The system MUST record Jira request IDs or response status codes for diagnostics instead of authorization headers or tokens.
- **REQ-039**: The system MUST escape Markdown-sensitive content and generate valid Jira links.
- **REQ-040**: The system MUST allow configured SAP module/workstream, implementation/testing phase, transport/request ID, and environment values to be mapped from Jira fields without inventing values. Each mapping MUST identify a Jira custom-field ID and expected field type; invalid IDs or incompatible types MUST fail configuration validation.
- **REQ-041**: The system MUST include issue key, title, Jira link, assignee, issue type, priority, SAP fields, and supported completion information in Completed This Week.
- **REQ-042**: The system MUST include issue key, title, Jira link, assignee, priority, due date, age, SAP fields, and blocked state in Work in Progress.
- **REQ-043**: The system MUST include assignee, sprint name, due date, and relevant SAP fields in Planned Next Week.
- **REQ-044**: The system MUST include issue key, title, priority, assignee, due date, age, labels, summary, and Jira link in Risks and Issues.
- **REQ-045**: The system MUST include issue key, title, priority, assignee, age, due date, and linked source issue when available in Blockers and Dependencies.
- **REQ-046**: The system MUST include milestone name, target date, current status or progress, RAG status, linked Jira source, and supported completion percentage in Milestones.
- **REQ-047**: The system MUST include source period or sprint context with every KPI value.
- **REQ-048**: The system MUST provide deterministic report output for identical inputs and configuration.
- **REQ-049**: The system MUST support a local configuration file containing no credentials. Credentials MUST be supplied through environment variables.
- **REQ-050**: The system MUST make no automatic changes to Jira records.

### Out-of-Scope Requirements

- **REQ-051**: Confluence integration is out of scope for this prototype.
- **REQ-052**: Milestone source precedence is out of scope because the prototype MUST use Jira epics only.
- **REQ-053**: Application-user authentication and authorization are out of scope for the local-only prototype.

### Key Entities

- **Report**: A generated weekly draft with reporting period, scope, metadata, sections, warnings, and provenance.
- **Issue**: A normalized Jira item with key, title, status category, assignee, issue type, priority, dates, labels, sprint, blocker state, and mapped SAP fields.
- **Sprint**: A Jira sprint with name, dates, status, and associated issues.
- **Milestone**: A delivery milestone sourced from a Jira epic with target date, progress, RAG status, and source link.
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

## Commit History

153644e Implement report checklist improvements
d96fe2c docs: add implementation plan and tasks
aea7a7a docs: add SpecKit project specification
2ab45f8 chore: project skeleton for prototype
c7991c5 Document backlog batch processing approaches
e4b61a5 Add module walkthrough validation workflow
390b89a Clear MCP server configuration
212c048 Add reusable instruction catalog
cada77a Add Module 14 GitHub issue report
1c0ca01 Update MCP setup and backlog issue links
824fd9e Annotate backlog implementation routes
f139598 Add working Windows MCP echo server
73adb9c Add compound interest and Jira metrics tools
1f45555 Harden reporting period instruction
89d85bc Add reporting period issue scope instruction
7ebf480 Add reusable instruction catalog
f942075 Initialize repository

## Commit Count

17

## Project Files

.env.example
.github/copilot-instructions.md
.github/skills/to-create-instructions/SKILL.md
.github/skills/to-create-status-report/SKILL.md
.github/skills/to-generate-jira-query/SKILL.md
.github/skills/to-write-meeting-notes/SKILL.md
.gitignore
.mcp.json
.vscode/mcp-echo.ps1
.vscode/mcp.json
.vscode/settings.json
README.md
backlog.md
client/package.json
client/public/.gitkeep
client/src/App.tsx
client/src/api/reports.ts
client/src/components/DataQualityWarnings.tsx
client/src/components/IssueTable.tsx
client/src/components/RAGSummary.tsx
client/src/components/ReportPreview.tsx
client/src/hooks/useReport.ts
client/src/main.tsx
client/src/pages/Dashboard.tsx
client/src/pages/ReportReview.tsx
client/src/types/report.ts
client/vite.config.ts
instructions/calculate-compound-interest.agent.md
instructions/calculate-reporting-period-and-issue-scope.agent.md
instructions/create-status-report.agent.md
instructions/creating-instructions/SKILL.md
instructions/creating-instructions/contract/main-rules.md
instructions/creating-instructions/contract/sub-skill.md
instructions/creating-instructions/contract/unix-philosophy.md
instructions/creating-instructions/scripts/write-entrypoints/SKILL.md
instructions/creating-instructions/scripts/write-entrypoints/scripts/tool.py
instructions/generate-jira-query.agent.md
instructions/main.agent.md
instructions/use-metrics.agent.md
instructions/write-meeting-notes.agent.md
jira_client.py
main.py
models.py
modules/module-01/walkthrough.md
modules/module-02/walkthrough.md
modules/module-03/walkthrough.md
modules/module-04/walkthrough.md
modules/module-05/walkthrough.md
modules/module-06/walkthrough.md
modules/module-07/walkthrough.md
modules/module-08/walkthrough.md
modules/module-09/walkthrough.md
modules/module-10/walkthrough.md
modules/module-11/walkthrough.md
modules/module-12/walkthrough.md
modules/module-13/walkthrough.md
modules/module-14/walkthrough.md
modules/validation-rules.md
notes.md
package.json
project_spec.md
report.py
server/package.json
server/src/.gitkeep
server/src/app.ts
server/src/config/config.ts
server/src/config/env.ts
server/src/jira/jiraClient.ts
server/src/jira/jiraMapper.ts
server/src/jira/jql.ts
server/src/middleware/errorHandler.ts
server/src/models/issue.ts
server/src/models/milestone.ts
server/src/models/sprint.ts
server/src/renderers/markdownRenderer.ts
server/src/routes/health.ts
server/src/routes/reports.ts
server/src/scheduler/weeklyReportJob.ts
server/src/services/metricsService.ts
server/src/services/ragService.ts
server/src/services/reportService.ts
server/src/utils/dates.ts
server/src/utils/logger.ts
server/tests/.gitkeep
server/tests/jira/.gitkeep
server/tests/routes/.gitkeep
server/tests/services/.gitkeep
server/tsconfig.json
shared/.gitkeep
shared/types/issue.ts
shared/types/report.ts
spec/analyze.md
spec/checklist.md
spec/checkpoints/plan-to-tasks.yaml
spec/checkpoints/spec-to-plan.yaml
spec/clarify.md
spec/constitution.md
spec/plan.md
spec/specification.md
spec/tasks.md
test_jira_client.py
test_metrics.py
test_report.py
test_validate_with_ai.py
tools/compound_interest.py
tools/metrics.py
tools/validate_with_ai.py
tsconfig.base.json
work/PROJECT_IDEAS.md
work/TODO.md
work/env-test/node_modules/.package-lock.json
work/env-test/node_modules/accepts/HISTORY.md
work/env-test/node_modules/accepts/LICENSE
work/env-test/node_modules/accepts/README.md
work/env-test/node_modules/accepts/index.js
work/env-test/node_modules/accepts/package.json
work/env-test/node_modules/body-parser/LICENSE
work/env-test/node_modules/body-parser/README.md
work/env-test/node_modules/body-parser/index.js
work/env-test/node_modules/body-parser/lib/read.js
work/env-test/node_modules/body-parser/lib/types/json.js
work/env-test/node_modules/body-parser/lib/types/raw.js
work/env-test/node_modules/body-parser/lib/types/text.js
work/env-test/node_modules/body-parser/lib/types/urlencoded.js
work/env-test/node_modules/body-parser/lib/utils.js
work/env-test/node_modules/body-parser/package.json
work/env-test/node_modules/bytes/History.md
work/env-test/node_modules/bytes/LICENSE
work/env-test/node_modules/bytes/Readme.md
work/env-test/node_modules/bytes/index.js
work/env-test/node_modules/bytes/package.json
work/env-test/node_modules/call-bind-apply-helpers/.eslintrc
work/env-test/node_modules/call-bind-apply-helpers/.github/FUNDING.yml
work/env-test/node_modules/call-bind-apply-helpers/.nycrc
work/env-test/node_modules/call-bind-apply-helpers/CHANGELOG.md
work/env-test/node_modules/call-bind-apply-helpers/LICENSE
work/env-test/node_modules/call-bind-apply-helpers/README.md
work/env-test/node_modules/call-bind-apply-helpers/actualApply.d.ts
work/env-test/node_modules/call-bind-apply-helpers/actualApply.js
work/env-test/node_modules/call-bind-apply-helpers/applyBind.d.ts
work/env-test/node_modules/call-bind-apply-helpers/applyBind.js
work/env-test/node_modules/call-bind-apply-helpers/functionApply.d.ts
work/env-test/node_modules/call-bind-apply-helpers/functionApply.js
work/env-test/node_modules/call-bind-apply-helpers/functionCall.d.ts
work/env-test/node_modules/call-bind-apply-helpers/functionCall.js
work/env-test/node_modules/call-bind-apply-helpers/index.d.ts
work/env-test/node_modules/call-bind-apply-helpers/index.js
work/env-test/node_modules/call-bind-apply-helpers/package.json
work/env-test/node_modules/call-bind-apply-helpers/reflectApply.d.ts
work/env-test/node_modules/call-bind-apply-helpers/reflectApply.js
work/env-test/node_modules/call-bind-apply-helpers/test/index.js
work/env-test/node_modules/call-bind-apply-helpers/tsconfig.json
work/env-test/node_modules/call-bound/.eslintrc
work/env-test/node_modules/call-bound/.github/FUNDING.yml
work/env-test/node_modules/call-bound/.nycrc
work/env-test/node_modules/call-bound/CHANGELOG.md
work/env-test/node_modules/call-bound/LICENSE
work/env-test/node_modules/call-bound/README.md
work/env-test/node_modules/call-bound/index.d.ts
work/env-test/node_modules/call-bound/index.js
work/env-test/node_modules/call-bound/package.json
work/env-test/node_modules/call-bound/test/index.js
work/env-test/node_modules/call-bound/tsconfig.json
work/env-test/node_modules/content-disposition/LICENSE
work/env-test/node_modules/content-disposition/README.md
work/env-test/node_modules/content-disposition/dist/index.d.ts
work/env-test/node_modules/content-disposition/dist/index.js
work/env-test/node_modules/content-disposition/dist/index.js.map
work/env-test/node_modules/content-disposition/package.json
work/env-test/node_modules/content-type/LICENSE
work/env-test/node_modules/content-type/README.md
work/env-test/node_modules/content-type/dist/index.d.ts
work/env-test/node_modules/content-type/dist/index.js
work/env-test/node_modules/content-type/dist/index.js.map
work/env-test/node_modules/content-type/package.json
work/env-test/node_modules/cookie-signature/History.md
work/env-test/node_modules/cookie-signature/LICENSE
work/env-test/node_modules/cookie-signature/Readme.md
work/env-test/node_modules/cookie-signature/index.js
work/env-test/node_modules/cookie-signature/package.json
work/env-test/node_modules/cookie/LICENSE
work/env-test/node_modules/cookie/README.md
work/env-test/node_modules/cookie/SECURITY.md
work/env-test/node_modules/cookie/index.js
work/env-test/node_modules/cookie/package.json
work/env-test/node_modules/debug/LICENSE
work/env-test/node_modules/debug/README.md
work/env-test/node_modules/debug/package.json
work/env-test/node_modules/debug/src/browser.js
work/env-test/node_modules/debug/src/common.js
work/env-test/node_modules/debug/src/index.js
work/env-test/node_modules/debug/src/node.js
work/env-test/node_modules/depd/History.md
work/env-test/node_modules/depd/LICENSE
work/env-test/node_modules/depd/Readme.md
work/env-test/node_modules/depd/index.js
work/env-test/node_modules/depd/lib/browser/index.js
work/env-test/node_modules/depd/package.json
work/env-test/node_modules/dunder-proto/.eslintrc
work/env-test/node_modules/dunder-proto/.github/FUNDING.yml
work/env-test/node_modules/dunder-proto/.nycrc
work/env-test/node_modules/dunder-proto/CHANGELOG.md
work/env-test/node_modules/dunder-proto/LICENSE
work/env-test/node_modules/dunder-proto/README.md
work/env-test/node_modules/dunder-proto/get.d.ts
work/env-test/node_modules/dunder-proto/get.js
work/env-test/node_modules/dunder-proto/package.json
work/env-test/node_modules/dunder-proto/set.d.ts
work/env-test/node_modules/dunder-proto/set.js
work/env-test/node_modules/dunder-proto/test/get.js
work/env-test/node_modules/dunder-proto/test/index.js
work/env-test/node_modules/dunder-proto/test/set.js
work/env-test/node_modules/dunder-proto/tsconfig.json
work/env-test/node_modules/ee-first/LICENSE
work/env-test/node_modules/ee-first/README.md
work/env-test/node_modules/ee-first/index.js
work/env-test/node_modules/ee-first/package.json
work/env-test/node_modules/encodeurl/LICENSE
work/env-test/node_modules/encodeurl/README.md
work/env-test/node_modules/encodeurl/index.js
work/env-test/node_modules/encodeurl/package.json
work/env-test/node_modules/es-define-property/.eslintrc
work/env-test/node_modules/es-define-property/.github/FUNDING.yml
work/env-test/node_modules/es-define-property/.nycrc
work/env-test/node_modules/es-define-property/CHANGELOG.md
work/env-test/node_modules/es-define-property/LICENSE
work/env-test/node_modules/es-define-property/README.md
work/env-test/node_modules/es-define-property/index.d.ts
work/env-test/node_modules/es-define-property/index.js
work/env-test/node_modules/es-define-property/package.json
work/env-test/node_modules/es-define-property/test/index.js
work/env-test/node_modules/es-define-property/tsconfig.json
work/env-test/node_modules/es-errors/.eslintrc
work/env-test/node_modules/es-errors/.github/FUNDING.yml
work/env-test/node_modules/es-errors/CHANGELOG.md
work/env-test/node_modules/es-errors/LICENSE
work/env-test/node_modules/es-errors/README.md
work/env-test/node_modules/es-errors/eval.d.ts
work/env-test/node_modules/es-errors/eval.js
work/env-test/node_modules/es-errors/index.d.ts
work/env-test/node_modules/es-errors/index.js
work/env-test/node_modules/es-errors/package.json
work/env-test/node_modules/es-errors/range.d.ts
work/env-test/node_modules/es-errors/range.js
work/env-test/node_modules/es-errors/ref.d.ts
work/env-test/node_modules/es-errors/ref.js
work/env-test/node_modules/es-errors/syntax.d.ts
work/env-test/node_modules/es-errors/syntax.js
work/env-test/node_modules/es-errors/test/index.js
work/env-test/node_modules/es-errors/tsconfig.json
work/env-test/node_modules/es-errors/type.d.ts
work/env-test/node_modules/es-errors/type.js
work/env-test/node_modules/es-errors/uri.d.ts
work/env-test/node_modules/es-errors/uri.js
work/env-test/node_modules/es-object-atoms/.eslintrc
work/env-test/node_modules/es-object-atoms/.github/FUNDING.yml
work/env-test/node_modules/es-object-atoms/CHANGELOG.md
work/env-test/node_modules/es-object-atoms/LICENSE
work/env-test/node_modules/es-object-atoms/README.md
work/env-test/node_modules/es-object-atoms/RequireObjectCoercible.d.ts
work/env-test/node_modules/es-object-atoms/RequireObjectCoercible.js
work/env-test/node_modules/es-object-atoms/ToObject.d.ts
work/env-test/node_modules/es-object-atoms/ToObject.js
work/env-test/node_modules/es-object-atoms/index.d.ts
work/env-test/node_modules/es-object-atoms/index.js
work/env-test/node_modules/es-object-atoms/isObject.d.ts
work/env-test/node_modules/es-object-atoms/isObject.js
work/env-test/node_modules/es-object-atoms/package.json
work/env-test/node_modules/es-object-atoms/test/index.js
work/env-test/node_modules/es-object-atoms/tsconfig.json
work/env-test/node_modules/escape-html/LICENSE
work/env-test/node_modules/escape-html/Readme.md
work/env-test/node_modules/escape-html/index.js
work/env-test/node_modules/escape-html/package.json
work/env-test/node_modules/etag/HISTORY.md
work/env-test/node_modules/etag/LICENSE
work/env-test/node_modules/etag/README.md
work/env-test/node_modules/etag/index.js
work/env-test/node_modules/etag/package.json
work/env-test/node_modules/express/LICENSE
work/env-test/node_modules/express/Readme.md
work/env-test/node_modules/express/index.js
work/env-test/node_modules/express/lib/application.js
work/env-test/node_modules/express/lib/express.js
work/env-test/node_modules/express/lib/request.js
work/env-test/node_modules/express/lib/response.js
work/env-test/node_modules/express/lib/utils.js
work/env-test/node_modules/express/lib/view.js
work/env-test/node_modules/express/package.json
work/env-test/node_modules/finalhandler/HISTORY.md
work/env-test/node_modules/finalhandler/LICENSE
work/env-test/node_modules/finalhandler/README.md
work/env-test/node_modules/finalhandler/index.js
work/env-test/node_modules/finalhandler/package.json
work/env-test/node_modules/forwarded/HISTORY.md
work/env-test/node_modules/forwarded/LICENSE
work/env-test/node_modules/forwarded/README.md
work/env-test/node_modules/forwarded/index.js
work/env-test/node_modules/forwarded/package.json
work/env-test/node_modules/fresh/HISTORY.md
work/env-test/node_modules/fresh/LICENSE
work/env-test/node_modules/fresh/README.md
work/env-test/node_modules/fresh/index.js
work/env-test/node_modules/fresh/package.json
work/env-test/node_modules/function-bind/.eslintrc
work/env-test/node_modules/function-bind/.github/FUNDING.yml
work/env-test/node_modules/function-bind/.github/SECURITY.md
work/env-test/node_modules/function-bind/.nycrc
work/env-test/node_modules/function-bind/CHANGELOG.md
work/env-test/node_modules/function-bind/LICENSE
work/env-test/node_modules/function-bind/README.md
work/env-test/node_modules/function-bind/implementation.js
work/env-test/node_modules/function-bind/index.js
work/env-test/node_modules/function-bind/package.json
work/env-test/node_modules/function-bind/test/.eslintrc
work/env-test/node_modules/function-bind/test/index.js
work/env-test/node_modules/get-intrinsic/.eslintrc
work/env-test/node_modules/get-intrinsic/.github/FUNDING.yml
work/env-test/node_modules/get-intrinsic/.nycrc
work/env-test/node_modules/get-intrinsic/CHANGELOG.md
work/env-test/node_modules/get-intrinsic/LICENSE
work/env-test/node_modules/get-intrinsic/README.md
work/env-test/node_modules/get-intrinsic/index.js
work/env-test/node_modules/get-intrinsic/package.json
work/env-test/node_modules/get-intrinsic/test/GetIntrinsic.js
work/env-test/node_modules/get-proto/.eslintrc
work/env-test/node_modules/get-proto/.github/FUNDING.yml
work/env-test/node_modules/get-proto/.nycrc
work/env-test/node_modules/get-proto/CHANGELOG.md
work/env-test/node_modules/get-proto/LICENSE
work/env-test/node_modules/get-proto/Object.getPrototypeOf.d.ts
work/env-test/node_modules/get-proto/Object.getPrototypeOf.js
work/env-test/node_modules/get-proto/README.md
work/env-test/node_modules/get-proto/Reflect.getPrototypeOf.d.ts
work/env-test/node_modules/get-proto/Reflect.getPrototypeOf.js
work/env-test/node_modules/get-proto/index.d.ts
work/env-test/node_modules/get-proto/index.js
work/env-test/node_modules/get-proto/package.json
work/env-test/node_modules/get-proto/test/index.js
work/env-test/node_modules/get-proto/tsconfig.json
work/env-test/node_modules/gopd/.eslintrc
work/env-test/node_modules/gopd/.github/FUNDING.yml
work/env-test/node_modules/gopd/CHANGELOG.md
work/env-test/node_modules/gopd/LICENSE
work/env-test/node_modules/gopd/README.md
work/env-test/node_modules/gopd/gOPD.d.ts
work/env-test/node_modules/gopd/gOPD.js
work/env-test/node_modules/gopd/index.d.ts
work/env-test/node_modules/gopd/index.js
work/env-test/node_modules/gopd/package.json
work/env-test/node_modules/gopd/test/index.js
work/env-test/node_modules/gopd/tsconfig.json
work/env-test/node_modules/has-symbols/.eslintrc
work/env-test/node_modules/has-symbols/.github/FUNDING.yml
work/env-test/node_modules/has-symbols/.nycrc
work/env-test/node_modules/has-symbols/CHANGELOG.md
work/env-test/node_modules/has-symbols/LICENSE
work/env-test/node_modules/has-symbols/README.md
work/env-test/node_modules/has-symbols/index.d.ts
work/env-test/node_modules/has-symbols/index.js
work/env-test/node_modules/has-symbols/package.json
work/env-test/node_modules/has-symbols/shams.d.ts
work/env-test/node_modules/has-symbols/shams.js
work/env-test/node_modules/has-symbols/test/index.js
work/env-test/node_modules/has-symbols/test/shams/core-js.js
work/env-test/node_modules/has-symbols/test/shams/get-own-property-symbols.js
work/env-test/node_modules/has-symbols/test/tests.js
work/env-test/node_modules/has-symbols/tsconfig.json
work/env-test/node_modules/hasown/.github/FUNDING.yml
work/env-test/node_modules/hasown/.nycrc
work/env-test/node_modules/hasown/CHANGELOG.md
work/env-test/node_modules/hasown/LICENSE
work/env-test/node_modules/hasown/README.md
work/env-test/node_modules/hasown/eslint.config.mjs
work/env-test/node_modules/hasown/index.d.ts
work/env-test/node_modules/hasown/index.js
work/env-test/node_modules/hasown/package.json
work/env-test/node_modules/hasown/tsconfig.json
work/env-test/node_modules/http-errors/HISTORY.md
work/env-test/node_modules/http-errors/LICENSE
work/env-test/node_modules/http-errors/README.md
work/env-test/node_modules/http-errors/index.js
work/env-test/node_modules/http-errors/package.json
work/env-test/node_modules/iconv-lite/LICENSE
work/env-test/node_modules/iconv-lite/README.md
work/env-test/node_modules/iconv-lite/encodings/dbcs-codec.js
work/env-test/node_modules/iconv-lite/encodings/dbcs-data.js
work/env-test/node_modules/iconv-lite/encodings/index.js
work/env-test/node_modules/iconv-lite/encodings/internal.js
work/env-test/node_modules/iconv-lite/encodings/sbcs-codec.js
work/env-test/node_modules/iconv-lite/encodings/sbcs-data-generated.js
work/env-test/node_modules/iconv-lite/encodings/sbcs-data.js
work/env-test/node_modules/iconv-lite/encodings/tables/big5-added.json
work/env-test/node_modules/iconv-lite/encodings/tables/cp936.json
work/env-test/node_modules/iconv-lite/encodings/tables/cp949.json
work/env-test/node_modules/iconv-lite/encodings/tables/cp950.json
work/env-test/node_modules/iconv-lite/encodings/tables/eucjp.json
work/env-test/node_modules/iconv-lite/encodings/tables/gb18030-ranges.json
work/env-test/node_modules/iconv-lite/encodings/tables/gbk-added.json
work/env-test/node_modules/iconv-lite/encodings/tables/shiftjis.json
work/env-test/node_modules/iconv-lite/encodings/utf16.js
work/env-test/node_modules/iconv-lite/encodings/utf32.js
work/env-test/node_modules/iconv-lite/encodings/utf7.js
work/env-test/node_modules/iconv-lite/lib/bom-handling.js
work/env-test/node_modules/iconv-lite/lib/helpers/merge-exports.js
work/env-test/node_modules/iconv-lite/lib/index.d.ts
work/env-test/node_modules/iconv-lite/lib/index.js
work/env-test/node_modules/iconv-lite/lib/streams.js
work/env-test/node_modules/iconv-lite/package.json
work/env-test/node_modules/iconv-lite/types/encodings.d.ts
work/env-test/node_modules/inherits/LICENSE
work/env-test/node_modules/inherits/README.md
work/env-test/node_modules/inherits/inherits.js
work/env-test/node_modules/inherits/inherits_browser.js
work/env-test/node_modules/inherits/package.json
work/env-test/node_modules/ipaddr.js/LICENSE
work/env-test/node_modules/ipaddr.js/README.md
work/env-test/node_modules/ipaddr.js/ipaddr.min.js
work/env-test/node_modules/ipaddr.js/lib/ipaddr.js
work/env-test/node_modules/ipaddr.js/lib/ipaddr.js.d.ts
work/env-test/node_modules/ipaddr.js/package.json
work/env-test/node_modules/is-promise/LICENSE
work/env-test/node_modules/is-promise/index.d.ts
work/env-test/node_modules/is-promise/index.js
work/env-test/node_modules/is-promise/index.mjs
work/env-test/node_modules/is-promise/package.json
work/env-test/node_modules/is-promise/readme.md
work/env-test/node_modules/math-intrinsics/.eslintrc
work/env-test/node_modules/math-intrinsics/.github/FUNDING.yml
work/env-test/node_modules/math-intrinsics/CHANGELOG.md
work/env-test/node_modules/math-intrinsics/LICENSE
work/env-test/node_modules/math-intrinsics/README.md
work/env-test/node_modules/math-intrinsics/abs.d.ts
work/env-test/node_modules/math-intrinsics/abs.js
work/env-test/node_modules/math-intrinsics/constants/maxArrayLength.d.ts
work/env-test/node_modules/math-intrinsics/constants/maxArrayLength.js
work/env-test/node_modules/math-intrinsics/constants/maxSafeInteger.d.ts
work/env-test/node_modules/math-intrinsics/constants/maxSafeInteger.js
work/env-test/node_modules/math-intrinsics/constants/maxValue.d.ts
work/env-test/node_modules/math-intrinsics/constants/maxValue.js
work/env-test/node_modules/math-intrinsics/floor.d.ts
work/env-test/node_modules/math-intrinsics/floor.js
work/env-test/node_modules/math-intrinsics/isFinite.d.ts
work/env-test/node_modules/math-intrinsics/isFinite.js
work/env-test/node_modules/math-intrinsics/isInteger.d.ts
work/env-test/node_modules/math-intrinsics/isInteger.js
work/env-test/node_modules/math-intrinsics/isNaN.d.ts
work/env-test/node_modules/math-intrinsics/isNaN.js
work/env-test/node_modules/math-intrinsics/isNegativeZero.d.ts
work/env-test/node_modules/math-intrinsics/isNegativeZero.js
work/env-test/node_modules/math-intrinsics/max.d.ts
work/env-test/node_modules/math-intrinsics/max.js
work/env-test/node_modules/math-intrinsics/min.d.ts
work/env-test/node_modules/math-intrinsics/min.js
work/env-test/node_modules/math-intrinsics/mod.d.ts
work/env-test/node_modules/math-intrinsics/mod.js
work/env-test/node_modules/math-intrinsics/package.json
work/env-test/node_modules/math-intrinsics/pow.d.ts
work/env-test/node_modules/math-intrinsics/pow.js
work/env-test/node_modules/math-intrinsics/round.d.ts
work/env-test/node_modules/math-intrinsics/round.js
work/env-test/node_modules/math-intrinsics/sign.d.ts
work/env-test/node_modules/math-intrinsics/sign.js
work/env-test/node_modules/math-intrinsics/test/index.js
work/env-test/node_modules/math-intrinsics/tsconfig.json
work/env-test/node_modules/media-typer/HISTORY.md
work/env-test/node_modules/media-typer/LICENSE
work/env-test/node_modules/media-typer/README.md
work/env-test/node_modules/media-typer/index.js
work/env-test/node_modules/media-typer/package.json
work/env-test/node_modules/merge-descriptors/index.d.ts
work/env-test/node_modules/merge-descriptors/index.js
work/env-test/node_modules/merge-descriptors/license
work/env-test/node_modules/merge-descriptors/package.json
work/env-test/node_modules/merge-descriptors/readme.md
work/env-test/node_modules/mime-db/HISTORY.md
work/env-test/node_modules/mime-db/LICENSE
work/env-test/node_modules/mime-db/README.md
work/env-test/node_modules/mime-db/db.json
work/env-test/node_modules/mime-db/index.js
work/env-test/node_modules/mime-db/package.json
work/env-test/node_modules/mime-types/HISTORY.md
work/env-test/node_modules/mime-types/LICENSE
work/env-test/node_modules/mime-types/README.md
work/env-test/node_modules/mime-types/index.js
work/env-test/node_modules/mime-types/mimeScore.js
work/env-test/node_modules/mime-types/package.json
work/env-test/node_modules/ms/index.js
work/env-test/node_modules/ms/license.md
work/env-test/node_modules/ms/package.json
work/env-test/node_modules/ms/readme.md
work/env-test/node_modules/negotiator/LICENSE
work/env-test/node_modules/negotiator/README.md
work/env-test/node_modules/negotiator/index.js
work/env-test/node_modules/negotiator/lib/accept.js
work/env-test/node_modules/negotiator/lib/charset.js
work/env-test/node_modules/negotiator/lib/encoding.js
work/env-test/node_modules/negotiator/lib/language.js
work/env-test/node_modules/negotiator/lib/mediaType.js
work/env-test/node_modules/negotiator/package.json
work/env-test/node_modules/object-inspect/.github/FUNDING.yml
work/env-test/node_modules/object-inspect/CHANGELOG.md
work/env-test/node_modules/object-inspect/LICENSE
work/env-test/node_modules/object-inspect/index.js
work/env-test/node_modules/object-inspect/package-support.json
work/env-test/node_modules/object-inspect/package.json
work/env-test/node_modules/object-inspect/readme.markdown
work/env-test/node_modules/object-inspect/stringWidth.js
work/env-test/node_modules/object-inspect/stringWidthRanges.js
work/env-test/node_modules/object-inspect/util.inspect.js
work/env-test/node_modules/on-finished/LICENSE
work/env-test/node_modules/on-finished/README.md
work/env-test/node_modules/on-finished/index.js
work/env-test/node_modules/on-finished/package.json
work/env-test/node_modules/once/LICENSE
work/env-test/node_modules/once/README.md
work/env-test/node_modules/once/once.js
work/env-test/node_modules/once/package.json
work/env-test/node_modules/parseurl/HISTORY.md
work/env-test/node_modules/parseurl/LICENSE
work/env-test/node_modules/parseurl/README.md
work/env-test/node_modules/parseurl/index.js
work/env-test/node_modules/parseurl/package.json
work/env-test/node_modules/path-to-regexp/LICENSE
work/env-test/node_modules/path-to-regexp/Readme.md
work/env-test/node_modules/path-to-regexp/dist/index.d.ts
work/env-test/node_modules/path-to-regexp/dist/index.js
work/env-test/node_modules/path-to-regexp/dist/index.js.map
work/env-test/node_modules/path-to-regexp/package.json
work/env-test/node_modules/proxy-addr/HISTORY.md
work/env-test/node_modules/proxy-addr/LICENSE
work/env-test/node_modules/proxy-addr/README.md
work/env-test/node_modules/proxy-addr/index.js
work/env-test/node_modules/proxy-addr/package.json
work/env-test/node_modules/qs/.github/FUNDING.yml
work/env-test/node_modules/qs/.github/SECURITY.md
work/env-test/node_modules/qs/.github/THREAT_MODEL.md
work/env-test/node_modules/qs/.nycrc
work/env-test/node_modules/qs/CHANGELOG.md
work/env-test/node_modules/qs/LICENSE.md
work/env-test/node_modules/qs/README.md
work/env-test/node_modules/qs/dist/qs.js
work/env-test/node_modules/qs/lib/formats.js
work/env-test/node_modules/qs/lib/index.js
work/env-test/node_modules/qs/lib/parse.js
work/env-test/node_modules/qs/lib/stringify.js
work/env-test/node_modules/qs/lib/utils.js
work/env-test/node_modules/qs/package.json
work/env-test/node_modules/qs/test/empty-keys-cases.js
work/env-test/node_modules/qs/test/parse.js
work/env-test/node_modules/qs/test/stringify.js
work/env-test/node_modules/qs/test/utils.js
work/env-test/node_modules/range-parser/HISTORY.md
work/env-test/node_modules/range-parser/LICENSE
work/env-test/node_modules/range-parser/README.md
work/env-test/node_modules/range-parser/index.js
work/env-test/node_modules/range-parser/package.json
work/env-test/node_modules/raw-body/LICENSE
work/env-test/node_modules/raw-body/README.md
work/env-test/node_modules/raw-body/index.d.ts
work/env-test/node_modules/raw-body/index.js
work/env-test/node_modules/raw-body/package.json
work/env-test/node_modules/router/HISTORY.md
work/env-test/node_modules/router/LICENSE
work/env-test/node_modules/router/README.md
work/env-test/node_modules/router/index.d.ts
work/env-test/node_modules/router/index.js
work/env-test/node_modules/router/lib/layer.js
work/env-test/node_modules/router/lib/param.js
work/env-test/node_modules/router/lib/route.d.ts
work/env-test/node_modules/router/lib/route.js
work/env-test/node_modules/router/lib/symbols.js
work/env-test/node_modules/router/lib/tracing.js
work/env-test/node_modules/router/package.json
work/env-test/node_modules/safer-buffer/LICENSE
work/env-test/node_modules/safer-buffer/Porting-Buffer.md
work/env-test/node_modules/safer-buffer/Readme.md
work/env-test/node_modules/safer-buffer/dangerous.js
work/env-test/node_modules/safer-buffer/package.json
work/env-test/node_modules/safer-buffer/safer.js
work/env-test/node_modules/safer-buffer/tests.js
work/env-test/node_modules/send/LICENSE
work/env-test/node_modules/send/README.md
work/env-test/node_modules/send/index.js
work/env-test/node_modules/send/package.json
work/env-test/node_modules/serve-static/LICENSE
work/env-test/node_modules/serve-static/README.md
work/env-test/node_modules/serve-static/index.js
work/env-test/node_modules/serve-static/package.json
work/env-test/node_modules/setprototypeof/LICENSE
work/env-test/node_modules/setprototypeof/README.md
work/env-test/node_modules/setprototypeof/index.d.ts
work/env-test/node_modules/setprototypeof/index.js
work/env-test/node_modules/setprototypeof/package.json
work/env-test/node_modules/setprototypeof/test/index.js
work/env-test/node_modules/side-channel-list/.editorconfig
work/env-test/node_modules/side-channel-list/.eslintrc
work/env-test/node_modules/side-channel-list/.github/FUNDING.yml
work/env-test/node_modules/side-channel-list/.nycrc
work/env-test/node_modules/side-channel-list/CHANGELOG.md
work/env-test/node_modules/side-channel-list/LICENSE
work/env-test/node_modules/side-channel-list/README.md
work/env-test/node_modules/side-channel-list/index.d.ts
work/env-test/node_modules/side-channel-list/index.js
work/env-test/node_modules/side-channel-list/list.d.ts
work/env-test/node_modules/side-channel-list/package.json
work/env-test/node_modules/side-channel-list/test/index.js
work/env-test/node_modules/side-channel-list/tsconfig.json
work/env-test/node_modules/side-channel-map/.editorconfig
work/env-test/node_modules/side-channel-map/.eslintrc
work/env-test/node_modules/side-channel-map/.github/FUNDING.yml
work/env-test/node_modules/side-channel-map/.nycrc
work/env-test/node_modules/side-channel-map/CHANGELOG.md
work/env-test/node_modules/side-channel-map/LICENSE
work/env-test/node_modules/side-channel-map/README.md
work/env-test/node_modules/side-channel-map/index.d.ts
work/env-test/node_modules/side-channel-map/index.js
work/env-test/node_modules/side-channel-map/package.json
work/env-test/node_modules/side-channel-map/test/index.js
work/env-test/node_modules/side-channel-map/tsconfig.json
work/env-test/node_modules/side-channel-weakmap/.editorconfig
work/env-test/node_modules/side-channel-weakmap/.eslintrc
work/env-test/node_modules/side-channel-weakmap/.github/FUNDING.yml
work/env-test/node_modules/side-channel-weakmap/.nycrc
work/env-test/node_modules/side-channel-weakmap/CHANGELOG.md
work/env-test/node_modules/side-channel-weakmap/LICENSE
work/env-test/node_modules/side-channel-weakmap/README.md
work/env-test/node_modules/side-channel-weakmap/index.d.ts
work/env-test/node_modules/side-channel-weakmap/index.js
work/env-test/node_modules/side-channel-weakmap/package.json
work/env-test/node_modules/side-channel-weakmap/test/index.js
work/env-test/node_modules/side-channel-weakmap/tsconfig.json
work/env-test/node_modules/side-channel/.editorconfig
work/env-test/node_modules/side-channel/.eslintrc
work/env-test/node_modules/side-channel/.github/FUNDING.yml
work/env-test/node_modules/side-channel/.nycrc
work/env-test/node_modules/side-channel/CHANGELOG.md
work/env-test/node_modules/side-channel/LICENSE
work/env-test/node_modules/side-channel/README.md
work/env-test/node_modules/side-channel/index.d.ts
work/env-test/node_modules/side-channel/index.js
work/env-test/node_modules/side-channel/package.json
work/env-test/node_modules/side-channel/test/index.js
work/env-test/node_modules/side-channel/tsconfig.json
work/env-test/node_modules/statuses/HISTORY.md
work/env-test/node_modules/statuses/LICENSE
work/env-test/node_modules/statuses/README.md
work/env-test/node_modules/statuses/codes.json
work/env-test/node_modules/statuses/index.js
work/env-test/node_modules/statuses/package.json
work/env-test/node_modules/toidentifier/HISTORY.md
work/env-test/node_modules/toidentifier/LICENSE
work/env-test/node_modules/toidentifier/README.md
work/env-test/node_modules/toidentifier/index.js
work/env-test/node_modules/toidentifier/package.json
work/env-test/node_modules/type-is/HISTORY.md
work/env-test/node_modules/type-is/LICENSE
work/env-test/node_modules/type-is/README.md
work/env-test/node_modules/type-is/index.js
work/env-test/node_modules/type-is/package.json
work/env-test/node_modules/unpipe/HISTORY.md
work/env-test/node_modules/unpipe/LICENSE
work/env-test/node_modules/unpipe/README.md
work/env-test/node_modules/unpipe/index.js
work/env-test/node_modules/unpipe/package.json
work/env-test/node_modules/vary/HISTORY.md
work/env-test/node_modules/vary/LICENSE
work/env-test/node_modules/vary/README.md
work/env-test/node_modules/vary/index.js
work/env-test/node_modules/vary/package.json
work/env-test/node_modules/wrappy/LICENSE
work/env-test/node_modules/wrappy/README.md
work/env-test/node_modules/wrappy/package.json
work/env-test/node_modules/wrappy/wrappy.js
work/env-test/package-lock.json
work/env-test/package.json
work/module-03-report.md
work/module-08-report.md
work/module-09-report.md
work/module-10-report.md
work/module-12-report.md
work/module-13-report.md
work/module-14-report.md
work/module-15-report.md
work/module-16-report.md
work/module03-task
work/reports/example.md
work/reports/instructions.md
work/reports/template.md
work/validation-results-debug/modules/module-01/walkthrough.md.result.md
