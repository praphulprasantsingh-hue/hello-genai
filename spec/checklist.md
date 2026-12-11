# Specification Implementation Checklist

**Assessment date:** 2026-12-11
**Scope:** REQ-001–REQ-053 and SC-001–SC-012 in [specification.md](specification.md)
**Evidence:** source review, strict builds/type-checks, frontend tests, backend tests, PostgreSQL integration tests, and mocked Jira/API workflows. No live Jira credentials were configured.

## Status key

- **Implemented?** Yes means code exists for the stated behavior; Partial means a specified part remains incomplete; N/A means explicitly out of scope.
- **Works?** Yes means an automated test or direct runtime check exercises the behavior; Partial means only a portion is exercised; Blocked means the external Jira smoke test was skipped without credentials.

## Requirements

| Requirement | Implemented? | Works? | Evidence and remaining gap |
|---|---|---|---|
| REQ-001 Environment Jira credentials | Yes | Yes | `jira-client.test.ts` verifies Basic auth and request IDs; env validation and secret redaction are covered. Live Jira auth is gated. |
| REQ-002 Jira projects, boards, issues, sprints, epics, versions, fields | Partial | Partial | REST client retrieves issues, project/board access is validated, boards provide sprints, epics are mapped from issues, and custom fields are mapped. Jira project versions are not retrieved. |
| REQ-003 Configuration validation | Yes | Partial | Configuration service, env validation, Jira preflight, mapping checks, JQL, and configuration UI are implemented; live Jira validation is not run. |
| REQ-004 Safe classified failures | Yes | Yes | Jira client classifies auth, rate limit, HTTP, network, timeout, invalid JSON, and partial pages; API/logging tests verify safe envelopes. |
| REQ-005 Local seven-day period and DST | Yes | Yes | Half-open period logic uses IANA time zones; unit test covers a DST transition. |
| REQ-006 Default/overridden issue types | Yes | Yes | Scoped JQL includes configured project and issue types; `jira-client.test.ts` asserts the composed retrieval scope. |
| REQ-007 Jira status categories | Yes | Yes | Mapper uses Jira category and has To Do/In Progress/Done boundary fixtures. |
| REQ-008 Issues entering Done during period | Partial | Partial | Completed section uses Jira status-category change/resolution timestamps and half-open boundaries. Jira changelog transitions and reopened issues are not queried. |
| REQ-009 Current In Progress issues | Yes | Yes | Grouping is by Jira In Progress category and domain fixtures cover it. |
| REQ-010 Due-soon and upcoming sprint work | Partial | Partial | Due-date and board upcoming-sprint grouping is implemented. Selection from actual sprint membership depends on Jira issue sprint fields; no live multi-board acceptance run was made. |
| REQ-011 Planned issue deduplication and ordering | Yes | Yes | Key deduplication and due-date/priority/key ordering are asserted in domain tests. |
| REQ-012 Risk sources | Partial | Partial | Impediment, label, flag, and blocker-link risk sources are handled. Arbitrary configured risk fields and priorities are not exposed as separate settings. |
| REQ-013 Blocker sources | Yes | Yes | Impediment types, Jira flags, and blocking links are mapped; domain/Jira tests exercise classification. |
| REQ-014 Epic milestones and provenance | Yes | Partial | Epic mapper preserves its Jira key and source URL, progress, and target date; no live Jira epic query was run. |
| REQ-015 KPIs | Partial | Partial | Completed, active, blocked, carry-over, velocity, aging, and due-date metrics are calculated and persisted. Carry-over uses selected closed/active sprint records and lacks changelog evidence for exact sprint-close membership. |
| REQ-016 Configurable RAG | Partial | Partial | Red/Amber/Green precedence and configured priority/age/due thresholds exist. Date-only overdue precision does not distinguish “less than one day overdue”; milestone completeness can yield Not enough data. |
| REQ-017 No inferred RAG | Yes | Yes | Empty issue sets and missing status/milestone data do not produce false Green; domain tests cover unavailable inputs. |
| REQ-018 Assignee display names | Yes | Yes | Mapper keeps display names only; missing assignee renders `Unassigned`; privacy tests cover account IDs and email exclusion. |
| REQ-019 No personal/credential leakage | Yes | Partial | Redaction, mapping, SQL schema, and fixture tests pass. A live acceptance scan of all generated artifacts is not possible without Jira credentials. |
| REQ-020 Direct issue links | Yes | Yes | Markdown output test verifies direct Jira links; keys are URL-encoded. |
| REQ-021 Sprint and milestone links | Yes | Partial | Sprint URLs are built from board/sprint IDs and epic URLs from Jira keys. Verified from mappings and output fixtures, not a live Jira site. |
| REQ-022 Missing values | Yes | Yes | Renderer and report-output test cover `Not set` and `Unassigned` without inferred values. |
| REQ-023 Cross-source deduplication | Yes | Yes | Normalization deduplicates by Jira issue key; duplicate fixture and unit assertion pass. |
| REQ-024 Custom JQL validation | Yes | Partial | Configuration validation sends scoped JQL to Jira and reports a safe error; live syntax validation requires configured Jira credentials. |
| REQ-025 Ordered Markdown sections | Yes | Yes | Report-output acceptance test asserts all required headings and their order. |
| REQ-026 Report metadata and warning state | Yes | Yes | Renderer includes period, team, scope, timestamp, data source, configuration version, and warning state; output test verifies metadata. |
| REQ-027 Workload names and counts only | Yes | Yes | Workload aggregates issue counts per configured member/Unassigned and does not estimate capacity. |
| REQ-028 English output | Yes | Yes | UI, generated report strings, and documentation are English. |
| REQ-029 Manual and weekly scheduling | Yes | Partial | Manual generation and weekly persisted schedule are implemented; timezone, claim lock, missed-run state, and UI save are tested. Full scheduled Jira generation awaits Jira credentials. |
| REQ-030 Local drafts/no distribution | Yes | Yes | Worker writes local Markdown; app contains no email/publication integration. Export requires review. |
| REQ-031 Provenance | Yes | Yes | Report snapshot, source snapshot, retrieval metadata, scope, period, and configuration revision are persisted and integration-tested. |
| REQ-032 Reviewed copy/export | Yes | Yes | UI and service gate copy/export on Reviewed; deterministic filename and overwrite confirmation are covered by integration/UI tests. |
| REQ-033 No Confluence | Yes | Yes | No Confluence connector or report source exists. |
| REQ-034 Per-section source state | Yes | Partial | Complete/partial/unavailable/no-data states are rendered and stored. Tests cover partial enrichment and empty sections; every failure permutation is not individually exercised. |
| REQ-035 Required/optional retrieval failure behavior | Yes | Partial | Required incomplete issue paging fails a generation; optional sprint failures mark affected sections. Automated fixtures cover partial paging; live source failure is not run. |
| REQ-036 Separate local settings and credentials | Yes | Yes | Non-sensitive configuration revisions are stored in local PostgreSQL; credentials are environment-only and excluded from configuration persistence. |
| REQ-037 Local output permissions | Yes | Partial | Worker/export use owner-only directory/file modes on POSIX; integration test checks exported file mode. Windows does not expose POSIX mode semantics. |
| REQ-038 Request IDs/status diagnostics | Yes | Yes | Request IDs and HTTP status are logged; auth/token values are redacted. Route and Jira client tests cover diagnostics. |
| REQ-039 Markdown escaping and links | Yes | Yes | Table-sensitive content is escaped and output fixtures check unsafe Markdown/link content. |
| REQ-040 SAP mappings and types | Yes | Partial | Four mappings carry Jira field IDs and expected types; preflight checks available Jira field metadata. Live field validation remains gated. |
| REQ-041 Completed section fields | Yes | Partial | Completed output includes normalized key/link, title, owner, type, priority, SAP fields and completion date where source data exists. Output acceptance uses deterministic fixtures. |
| REQ-042 Work in Progress fields | Yes | Partial | Output includes issue identity/link, owner, priority, due/age, SAP fields, sprint and blocked state where available. |
| REQ-043 Planned section fields | Yes | Partial | Planned grouping includes due/sprint candidates and renders normalized owner, sprint, due date, and SAP fields. No live multi-board run. |
| REQ-044 Risks and Issues fields | Partial | Partial | Risk issue details, labels, links, dates, age, owner, and priority are rendered. Impact/mitigation may remain `Not set` because Jira does not supply them. |
| REQ-045 Blockers and Dependencies fields | Yes | Partial | Blocker links preserve related source issue and details; fixture/output cases cover blockers, without a live Jira link check. |
| REQ-046 Milestone details | Partial | Partial | Epic mapping supplies name, target, status, source, and completion percentage. Per-milestone RAG may remain `Not enough data` when inputs are incomplete. |
| REQ-047 KPI source context | Yes | Yes | Each rendered and persisted KPI has source-period/sprint context; output tests verify context. |
| REQ-048 Deterministic output | Yes | Yes | Stable grouping/sorting and fixed-time report fixture compare identical renders. |
| REQ-049 Credential-free local config file | Partial | Partial | Credentials are environment-only and non-sensitive settings persist locally in PostgreSQL; a separate JSON/YAML configuration file is not implemented. |
| REQ-050 No Jira writes | Yes | Yes | Client exposes retrieval methods only; Jira tests verify read/search requests and no write API is wired into the app. |
| REQ-051 Confluence integration | N/A | N/A | Explicitly out of scope. |
| REQ-052 Milestone source precedence beyond epics | N/A | N/A | Jira epics are the only milestone source. |
| REQ-053 Application user authentication | N/A | N/A | Explicitly excluded for this local-only prototype. |

## Success criteria

| Criterion | Status | Evidence / limit |
|---|---|---|
| SC-001 Configure and generate in under five minutes | Not measured | UI workflow is covered with mocks; no timed human acceptance session. |
| SC-002 Every available issue source link is valid | Partial | Deterministic links are generated and output-tested; Jira host/link resolution was not checked live. |
| SC-003 Missing fields/assignees use required labels | Yes | Markdown and mapper tests assert `Not set`/`Unassigned`. |
| SC-004 Duplicate keys appear once | Yes | Duplicate Jira fixture and normalizer test pass. |
| SC-005 At least 95% successful attempts with available sources | Not measured | Performance fixture passes; no repeated live Jira success-rate trial. |
| SC-006 Failures are visible and non-sensitive | Partial | Safe classifications and UI/API error handling are tested; live Jira failure scenarios are gated. |
| SC-007 Unavailable KPI is not zero | Yes | Empty-input KPI tests assert null/unavailable. |
| SC-008 Reviewed copy/export without distribution | Yes | End-to-end UI flow and PostgreSQL export gate tests pass. |
| SC-009 Required sections and critical edge coverage | Partial | Required report sections plus empty, duplicate, missing, partial, status, RAG, and milestone fixtures are tested; changelog/reopen cases remain uncovered. |
| SC-010 Empty period has no fabricated records/false zeros | Yes | Domain tests assert null/unavailable KPIs and no-data section states. |
| SC-011 Complete report provenance and warnings | Yes | Output/evidence persistence tests verify metadata and source-state snapshots. |
| SC-012 No credentials/contact data in outputs/logs/fixtures | Partial | Redaction, fixture, mapper, migration and permission tests pass; final Jira-backed artifact scan was not run. |

## Verification run

- `npm run build --prefix server`: passed.
- `npm run typecheck --prefix client`: passed.
- `npm test --prefix client`: 5 files, 17 tests passed (after the latest history/accessibility/workflow changes).
- `TEST_DATABASE_URL=... npm test --prefix server`: 13 files passed, 1 live Jira file skipped; 54 tests passed, 1 skipped.
- Live Jira smoke: skipped because Jira credentials and a non-production project key are not configured.
- Docker Compose final rebuild/start: backend and frontend images built; database, backend, and frontend report healthy. `/api/health` returned `application=ready`, `database=ready`; frontend returned HTTP 200.

See [checkpoints/traceability.md](checkpoints/traceability.md) for requirement-to-task/test links and [release-checklist.md](release-checklist.md) for final acceptance fields.
