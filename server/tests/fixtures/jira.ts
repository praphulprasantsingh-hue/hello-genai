export const FIXED_TEST_TIME = new Date("2030-12-08T12:00:00.000Z");

export const jiraIssuePageFixture = {
  startAt: 0,
  maxResults: 1,
  total: 1,
  issues: [
    {
      id: "fixture-issue-1",
      key: "SAP-101",
      fields: {
        summary: "Fixture issue title",
        issuetype: { name: "Task" },
        status: {
          name: "In Progress",
          statusCategory: { name: "In Progress" },
        },
        assignee: { displayName: "Fixture User" },
        priority: { name: "Medium" },
        created: "2026-12-01T08:00:00.000Z",
        duedate: null,
        labels: [],
        sprint: [],
      },
    },
  ],
} as const;

export const emptyJiraIssuePageFixture = { issues: [], nextPageToken: undefined, isLast: true } as const;
export const duplicateJiraIssueFixture = [jiraIssuePageFixture.issues[0], { ...jiraIssuePageFixture.issues[0], fields: { ...jiraIssuePageFixture.issues[0].fields, summary: "Duplicate key copy" } }] as const;
export const partialJiraSearchResponseFixture = [
  { status: 200, body: { issues: [{ key: "SAP-201" }], nextPageToken: "page-2", isLast: false } },
  { status: 400, body: { errorMessages: ["private fixture text must not leak"] } },
] as const;
export const missingJiraFieldsFixture = { id: "fixture-missing-1", key: "SAP-102", fields: { summary: null, issuetype: null, status: null, assignee: null, priority: null, created: null, duedate: null, labels: null } } as const;
export const jiraStatusBoundaryFixtures = [
  { key: "SAP-103", fields: { status: { statusCategory: { key: "new", name: "To Do" } } } },
  { key: "SAP-104", fields: { status: { statusCategory: { key: "indeterminate", name: "In Progress" } } } },
  { key: "SAP-105", fields: { status: { statusCategory: { key: "done", name: "Done" } } } },
] as const;
export const jiraEpicMilestoneFixture = { id: "fixture-epic-1", key: "SAP-EPIC-1", fields: { summary: "Fixture milestone", issuetype: { name: "Epic" }, duedate: "2030-12-31", status: { name: "In Progress" }, progress: { percent: 60 } } } as const;
