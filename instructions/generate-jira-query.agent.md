# JQL Query Instructions

- Generate valid Jira Query Language (JQL) for the user's reporting scenario.
- Use the user's project, status, date range, assignee, and issue-type criteria when provided.
- When a required field or time range is unspecified, use clear placeholders or state the assumption.
- Prefer explicit, readable clauses and standard Jira fields; do not invent custom fields or project keys.
- Add `ORDER BY` when a useful sort order is evident, such as `ORDER BY updated DESC`.
- Briefly explain what the query returns and identify any placeholders the user must replace.

## Common Reporting Scenarios

- **Recently completed:** `project = <PROJECT_KEY> AND statusCategory = Done AND resolved >= startOfWeek()`
- **Currently in progress:** `project = <PROJECT_KEY> AND statusCategory = "In Progress" ORDER BY priority DESC, updated DESC`
- **Blocked work:** `project = <PROJECT_KEY> AND (status = Blocked OR labels = blocked) ORDER BY priority DESC, updated ASC`
- **Overdue work:** `project = <PROJECT_KEY> AND due < now() AND statusCategory != Done ORDER BY due ASC`
- **Unassigned open work:** `project = <PROJECT_KEY> AND assignee IS EMPTY AND statusCategory != Done ORDER BY priority DESC`
- **Updated during the past week:** `project = <PROJECT_KEY> AND updated >= -7d ORDER BY updated DESC`
