# Requirement Traceability Checkpoint

This checkpoint maps each specification requirement to its implementation tasks and the tests that provide evidence. Tests using PostgreSQL require `TEST_DATABASE_URL`; the opt-in Jira smoke additionally requires a non-production Jira project and credentials.

| Requirement | Implementation tasks | Test task(s) and evidence |
|---|---|---|
| REQ-001 | T019-T021, T036-T039 | T041, T087 — `server/tests/jira/jira-client.test.ts`, `server/tests/unit/config.test.ts`, `server/tests/security/fixtures.test.ts` |
| REQ-002 | T039, T042-T046 | T048 — Jira client tests and normalization/repository integration tests |
| REQ-003 | T019-T021, T036-T040 | T041 — `server/tests/unit/config.test.ts`, client page and workflow tests |
| REQ-004 | T010-T014, T019-T020, T036-T039, T042 | T041, T048, T087 — Jira classification, route envelope, and security tests |
| REQ-005 | T049 | T053, T084 — `server/tests/unit/report-domain.test.ts` |
| REQ-006 | T039, T042-T043 | T048, T084 — scoped JQL and Jira fixtures |
| REQ-007 | T043, T046 | T048, T053, T084 — status boundary mapper/domain fixtures |
| REQ-008 | T043, T049, T051 | T053, T084 — period boundary domain cases (Jira changelog/reopen remains a known gap) |
| REQ-009 | T043, T046, T051 | T053 — grouping and report-output tests |
| REQ-010 | T042-T046, T051 | T048, T053, T084 — sprint mapper, planned grouping, Jira fixtures |
| REQ-011 | T043, T046, T051 | T048, T053, T084 — duplicate and ordering fixtures |
| REQ-012 | T043, T046, T051 | T048, T053, T084 — labels, impediments, flags and blocker fixtures |
| REQ-013 | T043, T046, T051 | T048, T053, T084 — Jira mapper and report-domain cases |
| REQ-014 | T043-T046 | T048, T053, T084 — epic milestone mapping and report output |
| REQ-015 | T049, T051 | T053, T084 — `server/tests/unit/report-domain.test.ts` |
| REQ-016 | T050-T051 | T053, T084 — Red/Amber/Green and missing-data domain cases |
| REQ-017 | T050-T052 | T053, T084, T086 — empty/missing-data output cases |
| REQ-018 | T043, T052 | T048, T053, T086 — mapper and output fallback assertions |
| REQ-019 | T012, T019, T043, T052, T063 | T087 — `server/tests/security/fixtures.test.ts`, export permission tests |
| REQ-020 | T043, T052 | T048, T086 — direct issue link assertions |
| REQ-021 | T043, T052 | T048, T086 — sprint/epic link mapping and output assertions |
| REQ-022 | T043, T046, T052 | T048, T053, T086 — missing-field normalization and Markdown output |
| REQ-023 | T042-T046 | T048, T084 — duplicate Jira issue fixtures |
| REQ-024 | T039, T042 | T041, T048, T085 — configuration/JQL validation; T085 is credential-gated |
| REQ-025 | T051-T052 | T053, T086 — ordered report section assertions |
| REQ-026 | T052, T055-T058 | T060, T086 — generated metadata, persistence and Markdown assertions |
| REQ-027 | T046, T051-T052 | T048, T053, T086 — team filtering and workload output |
| REQ-028 | T022-T031, T052 | T035, T083 — English UI and workflow text review |
| REQ-029 | T056-T060, T075-T079 | T060, T079, T083 — manual flow, persisted schedule and UI tests |
| REQ-030 | T057-T058, T061-T065 | T060, T065, T087 — local output and reviewed export tests |
| REQ-031 | T044-T045, T054-T058 | T048, T060, T081 — source snapshot and immutable report tests |
| REQ-032 | T061-T065 | T065, T083 — review-gated copy/export workflow |
| REQ-033 | T001-T094 | T086 — structural scope review; no Confluence source is wired |
| REQ-034 | T046-T048, T051-T058, T066-T070 | T048, T070, T086 — source-state and exception coverage |
| REQ-035 | T042, T046, T056-T058 | T048, T060, T084 — required paging and optional enrichment failures |
| REQ-036 | T019-T021, T036-T038 | T041, T087 — credentials/environment and configuration persistence checks |
| REQ-037 | T057, T063 | T065, T087 — local file mode assertions |
| REQ-038 | T010-T014, T019-T020, T042 | T021, T041, T087 — request ID, safe error and redaction tests |
| REQ-039 | T052 | T053, T086 — escaping and valid source links |
| REQ-040 | T036-T039, T043 | T041, T048, T085 — mapping validation; live Jira metadata is gated |
| REQ-041 | T043, T046, T051-T052 | T053, T086 — completed section fixture/output |
| REQ-042 | T043, T046, T051-T052 | T053, T086 — in-progress section fixture/output |
| REQ-043 | T042-T046, T051-T052 | T048, T053, T086 — planned/sprint fixture/output |
| REQ-044 | T043, T046, T051-T052 | T048, T053, T086 — risk fixture/output |
| REQ-045 | T043, T046, T051-T052 | T048, T053, T086 — blocker-link fixture/output |
| REQ-046 | T043-T046, T051-T052 | T048, T053, T086 — epic milestone fixture/output |
| REQ-047 | T049, T052, T055 | T053, T086 — KPI context and persistence checks |
| REQ-048 | T051-T052 | T053, T086 — deterministic report rendering tests |
| REQ-049 | T019-T021, T036-T038, T092 | T041, T087 — env credentials/config persistence tests; separate config file is a documented gap |
| REQ-050 | T019-T020, T042 | T048, T087 — Jira retrieval client and no-credential persistence checks |
| REQ-051 | N/A, explicitly out of scope | T086 — structural scope review |
| REQ-052 | N/A, Jira epics are the selected source | T048, T086 — epic mapper and output fixtures |
| REQ-053 | N/A, explicitly out of scope | T083 — local-only UI workflow |

## Task coverage notes

- T001-T035 establish workspace, database/API contracts, routes, UI structure, components, and API state used across the in-scope requirements.
- T036-T079 implement the feature requirements; the matching test tasks are listed in the matrix.
- T080-T090 cover cross-feature behavior, edge cases, external smoke harness, report output, security, accessibility, performance, and concurrency/recovery.
- T091-T094 cover traceability, setup documentation, release evidence, and final checks.
- The live Jira smoke is intentionally skipped unless the operator explicitly configures a non-production project and credentials. This does not block mocked Jira tests.
