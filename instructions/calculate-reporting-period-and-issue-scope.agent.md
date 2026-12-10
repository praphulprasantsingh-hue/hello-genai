# Calculate Reporting Period and Issue Scope

- Use [`backlog.md`](../backlog.md) as the source of truth for this workflow.
- Accept these inputs in a structured format:
  + `time_zone`: an IANA time-zone identifier.
  + `reporting_period_override`: optional start and end timestamps; omit to use the previous seven calendar days.
  + `issue_types`: optional list of Jira issue types; default to `Epic`, `Story`, `Task`, `Bug`, and `Impediment`.
  + `team_scope`: optional project keys, boards, teams, or other configured Jira scope.
  + `assignee_scope`: optional inclusion rules for assignees.
  + `upcoming_sprint`: optional sprint identifiers or the configured upcoming-sprint rule.
  + `jira_issues`: normalized Jira issue records containing issue key, issue type, assignee, status category, status-change history, due date, priority, sprint, and source URL.
- Calculate the reporting period in the configured time zone as the previous seven complete calendar days.
  + When `reporting_period_override` is provided, validate that its start is earlier than its end and use those timestamps instead.
  + Convert boundaries to explicit UTC timestamps for Jira queries while preserving the configured time zone in report metadata.
  + Use half-open interval boundaries: include timestamps at or after the start and before the end.
- Build the base Jira scope from configured projects, boards, teams, assignee rules, and the effective issue-type list.
  + Apply configured filters as conjunctions and preserve any explicit custom JQL without weakening its constraints.
  + Reject ambiguous or conflicting scope rules instead of silently broadening the query.
- Identify completed issues as issues whose Jira status category entered `Done` within the reporting period.
- Identify in-progress issues as issues currently in Jira's `In Progress` status category.
- Identify due-soon issues as issues with a due date in the next seven calendar days relative to the period end.
- Identify upcoming-sprint issues as issues assigned to the configured upcoming sprint.
- Combine due-soon and upcoming-sprint issues into a planned-work list.
  + Deduplicate by Jira issue key.
  + Sort by due date ascending, priority descending, and issue key ascending.
  + Place issues with missing due dates after issues with known due dates.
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
