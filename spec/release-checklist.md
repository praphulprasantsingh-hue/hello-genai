# Release Acceptance Checklist

Use this checklist before creating a release build. For each item, record **Status**, **Evidence**, **Run date**, and **Owner**. A checked box without an evidence link or test result is not acceptance evidence.

## Requirement evidence

| Requirement | Status | Evidence / link | Run date | Owner |
|---|---|---|---|---|
| REQ-001 | ☐ |  |  |  |
| REQ-002 | ☐ |  |  |  |
| REQ-003 | ☐ |  |  |  |
| REQ-004 | ☐ |  |  |  |
| REQ-005 | ☐ |  |  |  |
| REQ-006 | ☐ |  |  |  |
| REQ-007 | ☐ |  |  |  |
| REQ-008 | ☐ |  |  |  |
| REQ-009 | ☐ |  |  |  |
| REQ-010 | ☐ |  |  |  |
| REQ-011 | ☐ |  |  |  |
| REQ-012 | ☐ |  |  |  |
| REQ-013 | ☐ |  |  |  |
| REQ-014 | ☐ |  |  |  |
| REQ-015 | ☐ |  |  |  |
| REQ-016 | ☐ |  |  |  |
| REQ-017 | ☐ |  |  |  |
| REQ-018 | ☐ |  |  |  |
| REQ-019 | ☐ |  |  |  |
| REQ-020 | ☐ |  |  |  |
| REQ-021 | ☐ |  |  |  |
| REQ-022 | ☐ |  |  |  |
| REQ-023 | ☐ |  |  |  |
| REQ-024 | ☐ |  |  |  |
| REQ-025 | ☐ |  |  |  |
| REQ-026 | ☐ |  |  |  |
| REQ-027 | ☐ |  |  |  |
| REQ-028 | ☐ |  |  |  |
| REQ-029 | ☐ |  |  |  |
| REQ-030 | ☐ |  |  |  |
| REQ-031 | ☐ |  |  |  |
| REQ-032 | ☐ |  |  |  |
| REQ-033 | ☐ |  |  |  |
| REQ-034 | ☐ |  |  |  |
| REQ-035 | ☐ |  |  |  |
| REQ-036 | ☐ |  |  |  |
| REQ-037 | ☐ |  |  |  |
| REQ-038 | ☐ |  |  |  |
| REQ-039 | ☐ |  |  |  |
| REQ-040 | ☐ |  |  |  |
| REQ-041 | ☐ |  |  |  |
| REQ-042 | ☐ |  |  |  |
| REQ-043 | ☐ |  |  |  |
| REQ-044 | ☐ |  |  |  |
| REQ-045 | ☐ |  |  |  |
| REQ-046 | ☐ |  |  |  |
| REQ-047 | ☐ |  |  |  |
| REQ-048 | ☐ |  |  |  |
| REQ-049 | ☐ |  |  |  |
| REQ-050 | ☐ |  |  |  |
| REQ-051 (out of scope) | N/A |  |  |  |
| REQ-052 (out of scope) | N/A |  |  |  |
| REQ-053 (out of scope) | N/A |  |  |  |

## Success criteria

| Criterion | Status | Measurement/evidence | Run date | Owner |
|---|---|---|---|---|
| SC-001 Complete configuration and report generation in under five minutes | ☐ |  |  |  |
| SC-002 Valid source link for every issue reference | ☐ |  |  |  |
| SC-003 Missing fields and assignees use required labels | ☐ |  |  |  |
| SC-004 Duplicate issue keys appear once in each section | ☐ |  |  |  |
| SC-005 At least 95% successful generation with available sources | ☐ |  |  |  |
| SC-006 Failure states are visible and non-sensitive | ☐ |  |  |  |
| SC-007 Unavailable KPIs are not represented as zero | ☐ |  |  |  |
| SC-008 Reviewed copy/export works without distribution | ☐ |  |  |  |
| SC-009 Test coverage includes required sections and critical edge cases | ☐ |  |  |  |
| SC-010 Empty periods contain no fabricated records or false zero metrics | ☐ |  |  |  |
| SC-011 Reports identify period, team, Jira scope, time, source, config version, and warnings | ☐ |  |  |  |
| SC-012 No credentials/contact details in reports, logs, fixtures, or exports | ☐ |  |  |  |

## Build and runtime validation

- [ ] `npm run build --prefix shared` — evidence: ______
- [ ] `npm run build --prefix server` — evidence: ______
- [ ] `npm run typecheck --prefix client` and client production build — evidence: ______
- [ ] `npm test --prefix client` — evidence: ______
- [ ] `TEST_DATABASE_URL=<disposable database> npm test --prefix server` — evidence: ______
- [ ] Clean, upgrade, repeat, and failed-migration rollback paths — evidence: ______
- [ ] Compose database, API, and client healthy; API/frontend smoke check — evidence: ______
- [ ] 2,000-issue performance limits (time, memory, requests, output size) — evidence: ______
- [ ] Optional Jira smoke using a read-only, non-production project — evidence or reason skipped: ______

## Security, privacy, and accessibility

- [ ] Confirm `.env` and Jira credentials are not tracked or stored in PostgreSQL configuration/reports.
- [ ] Confirm logs and API errors omit credentials, authorization headers, account IDs, and contact details.
- [ ] Confirm generated/exported files use owner-only permissions on supported POSIX hosts.
- [ ] Confirm reviewed-state gate for clipboard and file export, with explicit overwrite confirmation.
- [ ] Confirm no Jira write operation, email, publishing, or automatic distribution is wired into the workflow.
- [ ] Complete keyboard-only navigation, dialog focus/escape/restore, semantic label, and status announcement checks.
- [ ] Security/accessibility evidence link: ______

## Known limitations and release decision

Record open items from [checklist.md](checklist.md), including live Jira smoke status, lack of a separate JSON/YAML settings file, Jira version retrieval, changelog/reopen handling, and any incomplete RAG or multi-board behavior.

- **Known limitations accepted by:** ______
- **Evidence / issue links:** ______
- **Release decision:** ☐ Go ☐ No-go
- **Decision date and reviewer:** ______
