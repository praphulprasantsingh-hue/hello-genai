# How to Fill Out the Weekly Status Report

Use [template.md](./template.md) to prepare the weekly draft. The report is intended for steering committee members and product owners, with the Scrum team and SAP workstream leads as supporting readers. Review the draft before sharing it; do not publish or email it automatically.

## 1. Set the Reporting Context

Complete the report period, time zone, generation time, team name, and Jira scope. By default, the reporting period is the previous seven calendar days. Record the actual dates so readers can see exactly what is covered.

State the Jira project keys, board(s), and any additional filters used. Do not include credentials, tokens, personal contact details, or internal-only security details.

Set **Data status** to:

- **Complete** when all expected Jira data was retrieved.
- **Partial** when one or more sources or fields could not be retrieved.
- **No data** when the retrieval succeeded but returned no in-scope items.

Do not report unavailable metrics as zero. Use “Not set” for an unknown field, “Unassigned” for a missing assignee, and explain failed or partial retrieval under **Data Quality / Exceptions**.

## 2. Write the Executive Summary

Keep the summary concise and stakeholder-focused:

1. State the overall health and the main reason for it.
2. Highlight meaningful completed outcomes.
3. Call out the most important risk or blocker and its impact.
4. State the next action, owner, target date, or decision needed.

Use facts supported by Jira or explicitly identified project information. Do not infer completion, dates, scope, or impact.

## 3. Populate KPIs

- **Completed items:** Count issues that entered Jira’s **Done** status category during the reporting period.
- **In-progress items:** Count issues currently in the **In Progress** status category at report time.
- **Blocked items:** Count issues identified by the team’s configured blocker convention, such as a blocked status, a flagged issue, or an impediment relationship.
- **Carry-over:** Report only when the team’s definition and sprint data are known. Otherwise use “Not set”; do not invent a definition.
- **Velocity:** State both the value and unit (for example, story points or completed issue count) and identify the sprint or period. Use “Not set” if the measurement method or source data is unknown.
- **Aging risks:** Count items that meet the project’s configured aging threshold. Include that threshold in the context. If no threshold is configured, use “Not set.”

Give each metric its period or “as of” context. A successfully retrieved count of zero is `0`; missing or failed data is not zero.

## 4. List Completed Work

Include issues that entered the Done status category within the reporting period. Include the Jira key as a link, summary, assignee display name, issue type, priority, completion date, and SAP fields when available.

Do not include items merely because they are currently Done if they were completed outside the period. If no issues qualify, use the explicit no-completions sentence in the template.

## 5. List Work in Progress

Include issues currently in the In Progress status category. Record their owner, priority, due date, age, SAP workstream/phase, and blocked state when those values are available.

Calculate age consistently using the team’s agreed start event (such as created date or the date the issue entered In Progress). State the chosen convention if readers need it to interpret the number. If that convention is unknown, use “Not set.”

## 6. Identify Next Week’s Work

Include the union of:

- Issues due within the next seven calendar days.
- Issues assigned to the upcoming sprint.

Deduplicate by Jira issue key. Include the sprint, assignee, due date, Jira link, and SAP workstream/phase where available. Do not present an unconfirmed sprint assignment as planned work.

## 7. Record Risks, Issues, and Blockers

Use the configured Jira source rules. Impediment issue types are the default source for risks/issues; priority, due date, labels, flags, and custom fields can supplement them when configured.

For each significant item, state the impact, owner, due date or age when available, and a concrete mitigation or next action. For blockers, state what is blocked and what help, decision, or dependency is needed. Avoid repeating the same issue in multiple sections unless the additional context is useful.

## 8. Report Milestones and Team Workload

Source milestones from the configured Jira epics or versions/releases. Include the target date, status or progress, Jira link, and RAG only when supported by the available data. Use “Not set” for missing values.

Team workload is a set of issue counts by Jira assignee display name. Do not use it to imply availability, capacity, or individual performance.

## 9. Apply RAG Consistently

Use the project’s configured thresholds. The default rules are:

- **Red:** a critical/high overdue blocker exists, or a delivery milestone has been missed.
- **Amber:** a warning or aging risk exists, or an issue is approaching its due date or configured aging threshold.
- **Green:** no Red or Amber condition is met.

If data required to assess health is missing, use **Not enough data** and explain why rather than assuming Green. Explain the specific condition that caused Amber or Red.

## 10. Final Review

Before sharing:

- Check the report period, time zone, filters, counts, and calculations.
- Verify Jira links and ensure issue keys are not duplicated in combined lists.
- Confirm each RAG label follows the stated rules.
- Check that unknown values say “Not set” and missing assignees say “Unassigned.”
- Remove credentials, contact details, and internal-only security details.
- Make sure each material risk or blocker has a next action, owner, or explicit statement that one is needed.
- Mark partial data and unresolved follow-up clearly.

## Example

See [example.md](./example.md) for a fictional filled-in report. Its project key, issue keys, people, dates, metrics, and URLs are illustrative only.
