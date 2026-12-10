# Module 10 Completion Report

## Instruction Files

    Directory: C:\workspace\hello-genai\instructions


Mode                 LastWriteTime         Length Name                                                                 
----                 -------------         ------ ----                                                                 
-a----        10-12-2026     11:54          11079 calculate-reporting-period-and-issue-scope.agent.md                  
-a----        10-12-2026     10:26            574 create-status-report.agent.md                                        
-a----        10-12-2026     10:34           1333 generate-jira-query.agent.md                                         
-a----        10-12-2026     11:08           2089 main.agent.md                                                         
-a----        10-12-2026     10:33            371 write-meeting-notes.agent.md

## main.agent.md Contents

# Instruction Catalog

Each entry below is an instruction file with a one-line description. Optional sub-fields after `+`:
- **Keywords** — trigger words or phrases: if a user's request matches, load this instruction.
- **Target** — file glob pattern: if the current file or context matches, consider this instruction relevant.
- **Exceptions** — edge cases or clarifications that do not fit in the one-line description.

---

- [`./instructions/creating-instructions/SKILL.md`](./creating-instructions/SKILL.md) — Create, update, organize, and publish tool-agnostic instruction files and skills.
  + Keywords: create instruction, update instruction, creating instructions, main.agent.md, Copilot prompt, Cursor rule, Claude command
  + Target: `instructions/**`, `.github/prompts/**`, `.cursor/rules/**`, `.claude/**`

- [`./instructions/create-status-report.agent.md`](./create-status-report.agent.md) — Generate a concise weekly status report in Markdown.
  + Keywords: status report, weekly report, accomplishments, blockers, next week
  + Target: `work/reports/**`, `**/*status*.md`

- [`./instructions/calculate-reporting-period-and-issue-scope.agent.md`](./calculate-reporting-period-and-issue-scope.agent.md) — Calculate a timezone-aware reporting period and derive the scoped Jira issue sets for a weekly report.
  + Keywords: reporting period, issue scope, Jira issue selection, completed this week, in progress, due soon, upcoming sprint
  + Target: `backlog.md`, `**/*.py`, `**/*jira*.md`
  + Status: battle-tested

- [`./instructions/write-meeting-notes.agent.md`](./write-meeting-notes.agent.md) — Summarize a meeting with decisions and assigned action items.
  + Keywords: meeting notes, meeting summary, minutes, action items, owners
  + Target: `**/*meeting*.md`, `notes.md`

- [`./instructions/generate-jira-query.agent.md`](./generate-jira-query.agent.md) — Generate valid Jira Query Language for common reporting scenarios.
  + Keywords: JQL, Jira query, recently completed, in progress, blocked work, overdue work
  + Target: `**/*.py`, `**/*jira*.md`

## Sample Instruction

- File: calculate-reporting-period-and-issue-scope.agent.md
- Contents:

# Calculate Reporting Period and Issue Scope

- Use [`backlog.md`](../backlog.md) as the source of truth for this workflow.
- Accept these inputs in a structured format:
  + `time_zone`: an IANA time-zone identifier.
  + `reporting_period_override`: optional start and end timestamps; omit to use the previous seven calendar days.
  + `issue_types`: optional list of Jira issue types; default to `Epic`, `Story`, `Task`, `Bug`, and `Impediment`.
  + `team_scope`: optional project keys, boards, teams, or other configured Jira scope.
  + `assignee_scope`: optional inclusion rules for assignees.
  + `upcoming_sprint`: optional exact sprint identifier or the configured rule `next_sprint` or `current_and_next_sprint`.
  + `priority_order`: required ordered list of Jira priority names from highest to lowest; reject an unknown or duplicate priority name.
  + `jira_base_url`: required HTTPS Jira base URL without credentials or query parameters.
  + `jira_page_size`: optional integer from 1 through 100; default to 100.
  + `jira_timeout_seconds`: optional positive integer from 1 through 120; default to 30.
  + `jira_max_retries`: optional integer from 0 through 3; default to 3.
  + `jira_issues`: normalized Jira issue records containing issue key, issue type, assignee, status category, status-change history, due date, priority, priority rank, sprint, and source URL.
- Validate every input before processing:
  + Require a valid IANA `time_zone`; reject unsupported or ambiguous identifiers.
  + Require `reporting_period_override` values to be ISO 8601 timestamps with an explicit offset or a valid time-zone-aware representation.
  + Require `issue_types` to contain unique non-empty strings and `team_scope` and `assignee_scope` to use supported, explicit rules.
  + Require `upcoming_sprint` to be an exact identifier or one of the supported rules; do not infer a sprint from issue data.
  + Require `priority_order` to contain at least one unique non-empty priority name and define an explicit `Unranked` position after all configured priorities.
  + Require `jira_base_url` to use HTTPS, contain no credentials, query parameters, fragments, or non-root path suffixes, and resolve to the configured Jira tenant.
  + Require `jira_page_size`, `jira_timeout_seconds`, and `jira_max_retries` to be integers within their documented ranges.
  + Require every issue key to match the configured Jira project-key pattern, every source URL to be an HTTPS Jira URL, and every status category to be `To Do`, `In Progress`, or `Done`.
  + Require status-change history entries to contain a timestamp, previous status category, and new status category.
  + Require timestamps to be valid ISO 8601 values with explicit offsets; require due dates to be calendar dates or time-zone-aware timestamps.
  + Require `priority_rank` to be a non-negative integer when present and reject conflicting `priority` and `priority_rank` values.
  + Require each status-change history entry to be chronological, unique by timestamp and transition, and internally consistent with the issue's preceding status category.
  + Reject impossible transitions, duplicate transitions at the same timestamp, and histories that conflict with the issue's current status category.
  + Reject records with missing required fields, invalid field types, or conflicting values; include the issue key or record index in the validation warning.
- Calculate the reporting period in the configured time zone as the previous seven complete calendar days.
  + When `reporting_period_override` is provided, validate that its start is earlier than its end and use those timestamps instead.
  + Convert boundaries to explicit UTC timestamps for Jira queries while preserving the configured time zone in report metadata.
  + Use half-open interval boundaries: include timestamps at or after the start and before the end.
  + Define the default period end as the configured time zone's local midnight at the start of the current calendar day and the start as exactly seven calendar days before that end.
  + Define the due-soon interval as at or after the period end and before midnight after seven calendar days from the period end.
  + Use calendar-day arithmetic in the configured time zone before converting boundaries to UTC so daylight-saving transitions do not alter the seven-day span.
- Build the base Jira scope from configured projects, boards, teams, assignee rules, and the effective issue-type list.
  + Apply configured filters as conjunctions and preserve any explicit custom JQL without weakening its constraints.
  + Reject ambiguous or conflicting scope rules instead of silently broadening the query.
  + Construct JQL in this order: issue types, project or board scope, team scope, assignee scope, and the configured custom JQL.
  + Quote Jira values containing whitespace or JQL operators with escaped Jira string literals; never interpolate unvalidated configuration values.
  + Use `updated >= "<period-start>" AND updated < "<period-end>"` for completed-work retrieval, `duedate >= "<period-end>" AND duedate < "<due-soon-end>"` for due-soon retrieval, and sprint membership predicates for upcoming-sprint retrieval.
  + Use Jira's supported sprint identifier predicate for exact sprint selection; for named sprint rules, resolve sprint IDs before constructing the sprint predicate.
  + Validate the complete JQL locally for balanced quoting and allowed fields before submission, then validate it through Jira before retrieving records.
- Retrieve Jira issues with bounded pagination:
  + Use an explicit page size within the configured maximum, request fields required by the normalized schema, and continue until Jira reports no further pages.
  + Validate each response against the normalized schema before merging it into the result set.
  + Abort immediately on authentication failure, invalid base URL, invalid JQL, malformed response, schema validation failure, or incomplete pagination.
  + Retry transient network errors and HTTP 429 responses up to `jira_max_retries`, waiting 1, 2, and 4 seconds respectively with up to 250 milliseconds of jitter.
  + Abort after the retry limit or on any non-transient HTTP 4xx or 5xx response; never retry authentication, validation, invalid-JQL, or permanent HTTP failures.
  + Apply `jira_timeout_seconds` to every request and fail with a timeout diagnostic if the response does not complete within that window.
  + Preserve the Jira request identifier and HTTP status in diagnostics, but redact credentials, authorization headers, request bodies, and private account details.
  + Classify failures as `error` when they prevent required scope, retrieval, validation, or classification; classify missing optional values as `warning` when the result remains complete.
  + Emit a structured `error` and stop report generation for partial retrieval; never silently substitute an incomplete issue set.
- Identify completed issues as issues whose Jira status category entered `Done` within the reporting period.
- Identify in-progress issues as issues currently in Jira's `In Progress` status category.
- Identify due-soon issues as issues with a due date in the next seven calendar days relative to the period end.
- Identify upcoming-sprint issues using the exact configured sprint identifier or the configured supported rule:
  + `next_sprint` selects the sprint with the earliest start date after the period end.
  + `current_and_next_sprint` selects the active sprint at the period end plus the sprint with the earliest start date after it.
  + Treat a sprint as active only when its start timestamp is at or before the period end and its end timestamp is after the period end.
  + Reject a sprint rule when the sprint list is missing, ambiguous, or contains overlapping active sprints.
  + Reject duplicate sprint IDs, missing sprint IDs, missing start timestamps, or multiple future sprints with the same earliest start timestamp.
- Combine due-soon and upcoming-sprint issues into a planned-work list.
  + Deduplicate by Jira issue key.
  + Sort by due date ascending, priority rank ascending, and issue key ascending.
  + Use `priority_order` as the source of priority rank, where the first listed priority has rank 0.
  + Place issues with missing due dates after issues with known due dates and issues with `Unranked` priority after ranked priorities.
  + If a Jira priority is absent from `priority_order`, mark the issue as `Unranked` and add a warning instead of guessing its rank.
- Deduplicate issue results by Jira issue key:
  + Keep one record when all required fields match.
  + Reject conflicting duplicate records and include the issue key in the warning.
  + Never merge conflicting field values or prefer a result based on retrieval order.
- Emit a structured result containing:
  + `period`: configured time zone, local start and end, UTC start and end, and whether an override was used.
  + `scope`: effective issue types, team and assignee rules, Jira projects or boards, and any custom JQL.
  + `completed`: deduplicated issues that entered `Done` during the period.
  + `in_progress`: deduplicated issues currently in `In Progress`.
  + `due_soon`: deduplicated issues due within the next seven calendar days.
  + `upcoming_sprint`: deduplicated issues in the configured upcoming sprint.
  + `planned_work`: the deduplicated and sorted union of `due_soon` and `upcoming_sprint`.
  + `warnings`: omitted, invalid, or unavailable data that affects scope or classification.
- Include the Jira issue key and source URL for every emitted issue.
- Use Jira status categories rather than status display names for classification.
- Do not infer a completion timestamp from the current status when status-change history is unavailable.
- Do not convert unavailable data into a zero, false, empty result, or assumed sprint.
- Do not include issues outside the effective team, assignee, project, board, or issue-type scope.
- Do not mutate source Jira records or expose credentials, authorization headers, or private account details.
- Test every behavior change against this minimum matrix:
  + Period boundaries at midnight, across daylight-saving transitions, with an override, and with reversed or malformed timestamps.
  + Priority lists with missing, unknown, duplicate, and conflicting ranks.
  + Exact sprint IDs, `next_sprint`, `current_and_next_sprint`, missing sprint data, duplicate IDs, and overlapping active sprints.
  + Matching duplicates, conflicting duplicates, malformed issue records, and invalid Jira URLs or issue keys.
  + Authentication failure, invalid JQL, timeout, transient failure with retry, rate-limit exhaustion, malformed response, and incomplete pagination.
  + Empty Jira results, complete results, partial retrieval, and redaction of credentials and private account details.
- Treat a test matrix case as passing only when the result, diagnostics, and stop-or-continue decision match the stated rules.
