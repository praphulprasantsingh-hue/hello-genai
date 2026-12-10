# Weekly Status Report

> **Illustrative example only.** Project data, people, metrics, dates, and Jira links below are fictional.

## Report Details

| Field | Value |
|---|---|
| Reporting period | 2026-11-30 to 2026-12-06 (Europe/Berlin) |
| Generated | 2026-12-07 09:00 Europe/Berlin |
| Team | SAP Brownfield Delivery |
| Jira scope | DEMO project, active sprint `Sprint 12`, team board |
| Data status | Complete |

## Executive Summary

**Overall health: Amber**

The team completed three issues this week and finished the initial FI mapping review. Most active-sprint work is progressing, but one high-priority integration issue is blocked while the test endpoint is being provisioned. The integration dependency is the main schedule concern; the technical lead is following up with the platform team by 2026-12-08.

## RAG and KPI Summary

| KPI | Value | Period / context |
|---|---:|---|
| Completed items | 3 | 2026-11-30 to 2026-12-06 |
| In-progress items | 6 | As of 2026-12-07 09:00 |
| Blocked items | 1 | As of 2026-12-07 09:00 |
| Carry-over | Not set | Sprint carry-over definition not configured |
| Velocity | 18 story points | Fictional Sprint 11 completed total |
| Aging risks | 1 | Configured threshold: In Progress for more than 7 days |

## Completed This Week

| Issue | Summary | Assignee | Type / priority | SAP workstream / phase | Transport / environment | Completed |
|---|---|---|---|---|---|---|
| [DEMO-101](https://jira.example.com/browse/DEMO-101) | Review FI company-code mapping | Alex Example | Story / Medium | FI / Design | Not set / DEV | 2026-12-02 |
| [DEMO-104](https://jira.example.com/browse/DEMO-104) | Validate vendor master extract | Sam Example | Task / High | Data Migration / Validation | TR-EXAMPLE-001 / DEV | 2026-12-04 |
| [DEMO-108](https://jira.example.com/browse/DEMO-108) | Confirm test scenario ownership | Jordan Example | Task / Low | Testing / Preparation | Not set / Not set | 2026-12-05 |

## Work in Progress

| Issue | Summary | Assignee | Priority | Due date | Age | SAP workstream / phase | Blocked? |
|---|---|---|---|---|---:|---|---|
| [DEMO-112](https://jira.example.com/browse/DEMO-112) | Configure interface test endpoint | Alex Example | High | 2026-12-08 | 8 days | Integration / Realization | Yes |
| [DEMO-115](https://jira.example.com/browse/DEMO-115) | Map open-item conversion rules | Sam Example | Medium | 2026-12-10 | 4 days | FI / Data Migration | No |
| [DEMO-116](https://jira.example.com/browse/DEMO-116) | Reconcile legacy cost-center values | Alex Example | Medium | 2026-12-11 | 3 days | CO / Data Migration | No |
| [DEMO-117](https://jira.example.com/browse/DEMO-117) | Prepare regression test evidence | Sam Example | Low | 2026-12-12 | 2 days | Testing / Preparation | No |
| [DEMO-118](https://jira.example.com/browse/DEMO-118) | Validate purchasing approval workflow | Jordan Example | Medium | 2026-12-10 | 5 days | MM / Testing | No |
| [DEMO-120](https://jira.example.com/browse/DEMO-120) | Confirm legacy attachment retention | Unassigned | Low | Not set | 1 day | Data Migration / Analysis | No |

## Planned Next Week

| Issue | Summary | Assignee | Sprint | Due date | SAP workstream / phase |
|---|---|---|---|---|---|
| [DEMO-119](https://jira.example.com/browse/DEMO-119) | Execute customer master mock load | Jordan Example | Sprint 13 | 2026-12-09 | Data Migration / Mock Load |
| [DEMO-121](https://jira.example.com/browse/DEMO-121) | Review integration test results | Alex Example | Sprint 13 | Not set | Integration / Testing |

## Risks and Issues

| Issue | Risk / issue | Priority | Owner | Due date | Age | Impact / mitigation |
|---|---|---|---|---|---:|---|
| [DEMO-112](https://jira.example.com/browse/DEMO-112) | Test endpoint provisioning is pending | High | Alex Example | 2026-12-08 | 8 days | May delay interface testing. Platform team to confirm endpoint availability by 2026-12-08. |

## Blockers and Dependencies

| Issue | Blocker / dependency | Priority | Owner | Age | Help needed / next action |
|---|---|---|---|---:|---|
| [DEMO-112](https://jira.example.com/browse/DEMO-112) | Waiting for the test endpoint from the platform team | High | Alex Example | 8 days | Platform team to provide an availability update by 2026-12-08; escalate to the integration lead if missed. |

## Milestones

| Milestone | Target date | Status / progress | RAG | Jira link | Notes |
|---|---|---|---|---|---|
| FI mapping sign-off | 2026-12-11 | In progress / 75% | Amber | [DEMO-100](https://jira.example.com/browse/DEMO-100) | Final business review remains. |
| First integration test cycle | 2026-12-18 | Not set | Not set | [DEMO-110](https://jira.example.com/browse/DEMO-110) | Progress field is not configured in Jira. |

## Team Workload

| Assignee | Open issues | In-progress issues | Blocked issues |
|---|---:|---:|---:|
| Alex Example | 3 | 2 | 1 |
| Jordan Example | 2 | 1 | 0 |
| Sam Example | 2 | 2 | 0 |
| Unassigned | 1 | 1 | 0 |

## Data Quality / Exceptions

- **Missing or unavailable data:** Carry-over definition is not configured; milestone progress is not set for the first integration test cycle.
- **Partial Jira retrieval / API warnings:** None.
- **Assumptions or filters applied:** Planned work is the deduplicated union of next-seven-day due items and issues assigned to the upcoming sprint.
- **Follow-up needed before distribution:** Confirm endpoint provisioning status and update the FI sign-off milestone after business review.
