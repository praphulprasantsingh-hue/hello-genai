# Task Analysis: Jira Weekly Status Report Generator

## Analysis Summary

The task set is complete in structure and covers all 50 in-scope requirements, but it is not yet implementation-ready. The highest-risk gaps are:

1. The required `POST /api/reports/{reportId}/retry` endpoint has no dedicated task.
2. Report drafts are persisted in the database, but there is no task that writes the reviewed Markdown to the configured output directory.
3. Data-quality exception capture occurs before the exception migration/repository is available.
4. The Dashboard depends on source-status data but does not depend on the source-status API feature.
5. The frontend Compose service depends on backend Compose configuration before the backend Dockerfile is available.
6. The specification defines local-only operation but still includes `401`/`403` API statuses.
7. Report deletion is added to tasks without a corresponding specification endpoint or explicit delete behavior.
8. The requirement mapping contains duplicated task ranges and expanded task lists that are not consistent with the task table.
9. Several tasks combine multiple concerns and should be split to remain independently executable.
10. The task set lacks explicit API contract artifacts, an endpoint inventory, and a database schema diagram.

## Per-Task Assessment

| Task | Complexity | Risks | Dependencies |
|---|---|---|---|
| T001 | Low | Directory names or boundaries may drift from the plan. | None |
| T002 | Medium | Dependency versions and scripts may not be consistent across packages. | T001 |
| T003 | Medium | Path aliases can create circular package dependencies. | T002 |
| T004 | Low | Ignore rules may accidentally exclude required source or configuration files. | T001 |
| T005 | Medium | Compose references a backend image before its Dockerfile exists. | T001, T002 |
| T006 | Medium | Production image may include development dependencies or run as root. | T002, T003 |
| T007 | High | Schema omissions can require destructive later migrations. | T005 |
| T008 | High | Repository abstraction can hide transaction and concurrency defects. | T007 |
| T009 | Medium | Incorrect transaction boundaries can leak connections or commit partial changes. | T007 |
| T010 | Medium | Middleware ordering or body limits can break valid requests. | T001, T002 |
| T011 | Medium | Validation schemas can diverge from shared contracts. | T010 |
| T012 | Medium | Redaction can miss nested tokens or error objects. | T010 |
| T013 | Low | Placeholder routes can accidentally become permanent behavior. | T010, T015 |
| T014 | Medium | Lifecycle route ownership can conflict with report routes. | T010, T015, T016 |
| T015 | Medium | API envelope changes can invalidate all clients. | T002 |
| T016 | High | Domain contracts can omit fields required by persistence or UI. | T002 |
| T017 | Medium | Contract tests may verify shape but not behavior. | T015, T016 |
| T018 | Medium | Pagination limits and defaults are not defined. | T015, T016 |
| T019 | Medium | Environment parsing can expose secrets in validation errors. | T001, T002 |
| T020 | Medium | Jira authentication and retry behavior may be incorrect for Jira Cloud. | T019 |
| T021 | Low | Test setup can accidentally depend on live credentials. | T001, T002 |
| T022 | Medium | Frontend dependency versions or scripts may conflict with Vite. | T015, T016 |
| T023 | Low | Path aliases can diverge from backend contracts. | T022, T016 |
| T024 | Medium | Navigation can omit required routes or fail keyboard navigation. | T022 |
| T025 | Medium | Frontend proxy and loopback binding can be misconfigured. | T022, T005 |
| T026 | Medium | Route names or URL structure can become inconsistent. | T022, T024 |
| T027 | Medium | Placeholder pages can remain incomplete in later phases. | T026 |
| T028 | Medium | Error boundaries can expose internal exception details. | T026 |
| T029 | Medium | Shared components can have inconsistent accessibility behavior. | T024 |
| T030 | Medium | Table/dialog behavior can fail keyboard and focus management tests. | T024 |
| T031 | Low | Styles can fail contrast or responsive requirements. | T022 |
| T032 | Medium | API client can incorrectly handle non-JSON or partial responses. | T015, T022 |
| T033 | Medium | Server-state cache keys or invalidation can become inconsistent. | T032, T016 |
| T034 | Medium | Polling and cancellation can race with lifecycle transitions. | T032, T016 |
| T035 | Low | API mocks can drift from actual contracts. | T022 |
| T036 | High | Configuration validation may omit required fields or accept invalid mappings. | T019, T016 |
| T037 | High | Optimistic concurrency and active-revision invariants are error-prone. | T007, T008 |
| T038 | Medium | Route behavior may differ from configuration service validation. | T036, T037, T015 |
| T039 | High | Jira field discovery and authentication behavior varies by instance. | T019, T020 |
| T040 | Medium | Credentials may be exposed or configuration edits may lose unsaved state. | T032, T033, T038 |
| T041 | Medium | Tests may not cover every configuration contract and concurrency edge. | T036, T037, T038, T039, T040 |
| T042 | High | Pagination, rate limits, and bounded concurrency can produce incomplete data. | T039 |
| T043 | Medium | Jira field schemas and custom-field types may vary. | T039 |
| T044 | Medium | Schema constraints may not support all Jira and report association cases. | T007 |
| T045 | High | Mutable issue records may undermine immutable report evidence. | T007, T008, T016, T044 |
| T046 | High | Exception persistence is attempted before the exception migration/repository exists. | T042, T043, T045 |
| T047 | Medium | Exception endpoints cannot be complete before exception persistence exists. | T046, T013 |
| T048 | Medium | Integration fixtures may not cover all Jira response variants. | T042, T043, T045, T046, T047 |
| T049 | High | Time-zone, sprint, and boundary calculations are easy to implement incorrectly. | T046 |
| T050 | High | RAG thresholds and missing-data precedence require precise rule tests. | T049 |
| T051 | High | Sorting and grouping can silently omit or duplicate records. | T046, T049 |
| T052 | Medium | Markdown escaping and links can be incorrect for special characters. | T051, T016 |
| T053 | Medium | Tests may not cover every section and data-quality state. | T049, T050, T051, T052 |
| T054 | High | Report-evidence schema may not enforce immutability or cascading deletion. | T007, T045 |
| T055 | High | Repository operations can violate transactional integrity or snapshot immutability. | T045, T007, T054 |
| T056 | High | Lifecycle transitions and idempotency races are difficult to make deterministic. | T055, T016 |
| T057 | High | Cancellation and restart recovery can leave jobs in inconsistent states. | T056 |
| T058 | High | Route ownership, retry behavior, and deletion semantics are incomplete. | T055, T056, T057 |
| T059 | High | Polling, cancellation, retry, and failure UI can become inconsistent. | T032, T033, T034, T058 |
| T060 | High | Restart, cancellation, and idempotency tests may be flaky or incomplete. | T055, T056, T057, T058, T059 |
| T061 | High | Review state transitions can allow invalid or conflicting updates. | T055 |
| T062 | Medium | Export and review endpoint semantics can diverge from UI behavior. | T058, T061 |
| T063 | Medium | File permissions and overwrite confirmation are platform-dependent. | T062 |
| T064 | High | Review UI may allow export before server-side approval. | T059, T062 |
| T065 | Medium | Tests may not cover every invalid transition or file collision. | T061, T062, T063, T064 |
| T066 | Medium | Exception schema may not support all report sections or resolution states. | T007 |
| T067 | Medium | Repository behavior can expose credential-bearing messages. | T046, T055, T066 |
| T068 | Medium | Source-status API and exception API may have inconsistent state semantics. | T047, T067 |
| T069 | Medium | Data-quality UI may not accurately represent partial and unavailable states. | T033, T068 |
| T070 | Medium | Tests may omit safe-message and pagination cases. | T067, T068, T069 |
| T071 | Medium | History queries may expose mutable report data or incorrect ordering. | T055 |
| T072 | Medium | History UI may not support all required filters and compare behavior. | T033, T071 |
| T073 | Medium | Dashboard can show stale or inconsistent source/report status. | T032, T033, T071 |
| T074 | Medium | Tests may not cover pagination, empty states, or latest-report races. | T071, T072, T073 |
| T075 | Medium | Scheduler schema can conflict with generation lifecycle locking. | T007 |
| T076 | High | Database locks and restart behavior can create duplicate or stalled runs. | T007, T057, T075 |
| T077 | High | Scheduled retry and missed-run rules can diverge from manual generation. | T056, T076 |
| T078 | Medium | Schedule UI can expose configuration details or omit failure status. | T073, T076 |
| T079 | Medium | Scheduler tests can be time-dependent and flaky. | T076, T077, T078 |
| T080 | High | Broad integration task can hide feature-specific failures. | T036-T079 |
| T081 | Medium | Snapshot immutability tests may only check database rows, not rendered output. | T052, T055 |
| T082 | Medium | Migration tests may not cover every upgrade and rollback path. | T007 |
| T083 | High | End-to-end tests can be brittle and may require live services. | T036, T040, T059, T064, T069, T072, T077 |
| T084 | High | Fixtures may not represent real Jira pagination or field shapes. | T042, T043, T045, T046, T049, T050, T051, T052 |
| T085 | Medium | Live tests may leak credentials or depend on unavailable Jira configuration. | T042, T043, T045, T046, T055, T056, T057, T058 |
| T086 | Medium | Output assertions may miss metadata or escaping edge cases. | T052, T055, T058 |
| T087 | Medium | Security tests may not inspect every output and log channel. | T012, T019, T063 |
| T088 | Medium | Automated checks cannot fully prove keyboard-only usability. | T022, T023, T024, T026, T027, T028, T029, T030, T031 |
| T089 | High | Memory ceiling and request-limit measurement can be environment-dependent. | T042, T055, T056, T057, T058 |
| T090 | High | Concurrency tests can be nondeterministic or leave locked records. | T037, T057, T076 |
| T091 | Medium | Traceability can claim coverage without executable tests. | T036-T090 |
| T092 | Medium | Documentation may omit environment or container setup details. | None |
| T093 | Medium | Checklist can be completed without evidence links. | T091 |
| T094 | High | Final validation can fail because earlier tasks do not provide stable evidence. | T080-T093 |

## Cross-Artifact Gaps

### GAP-001: Missing retry endpoint task

- **Artifacts:** specification, plan, tasks
- **Issue:** The specification defines `POST /api/reports/{reportId}/retry`, but no task implements it.
- **Impact:** A required API capability is omitted.
- **Resolution:** Add a task under report generation or data quality for retry endpoint behavior, retry limits, and failure response.

### GAP-002: Missing configured output-directory write

- **Artifacts:** specification, plan, tasks
- **Issue:** Tasks persist Markdown in the database and support browser download, but no task writes the draft to `REPORT_OUTPUT_DIR`.
- **Impact:** REQ-030 is only partially implemented.
- **Resolution:** Add a task for atomic file creation, UTF-8 encoding, permissions, overwrite confirmation, and configured-directory validation.

### GAP-003: Exception capture precedes exception persistence

- **Artifacts:** plan, tasks
- **Issue:** T046 captures data-quality exceptions before T066 migration and T067 repository.
- **Impact:** The task sequence cannot satisfy persistence behavior.
- **Resolution:** Move exception persistence to T066/T067 or add T066/T067 as dependencies of T046 and T047.

### GAP-004: Dashboard lacks source-status dependency

- **Artifacts:** specification, tasks
- **Issue:** T073 displays Jira source status but depends only on report-history persistence and frontend hooks.
- **Impact:** Dashboard integration can be built against an unavailable API.
- **Resolution:** Add T068 as a dependency of T073 and T074.

### GAP-005: Docker dependency ordering is incorrect

- **Artifacts:** plan, tasks
- **Issue:** T005 defines Compose before T006 creates the backend Dockerfile, and T025 depends on T005 rather than T006.
- **Impact:** Compose cannot be validated in the intended task order.
- **Resolution:** Make T005 depend on T006, or split Compose configuration from Dockerfile creation.

### GAP-006: Report deletion is not specified

- **Artifacts:** specification, tasks
- **Issue:** Tasks add local deletion behavior but the specification does not define delete endpoints, confirmation, or referential cleanup.
- **Impact:** Scope and API contracts are inconsistent.
- **Resolution:** Add a specification requirement and endpoint, or remove deletion from tasks.

### GAP-007: Report comparison is not implemented

- **Artifacts:** specification, tasks
- **Issue:** Report History UI promises report comparison, but no task implements comparison data or UI.
- **Impact:** A stated user action has no implementation task.
- **Resolution:** Add a comparison endpoint/UI task or remove comparison from the screen.

### GAP-008: API authentication statuses conflict with local-only scope

- **Artifacts:** specification, tasks
- **Issue:** The API contract includes `401` and `403`, while application authentication and authorization are explicitly out of scope.
- **Impact:** The contract is contradictory and tests may define nonexistent behavior.
- **Resolution:** Remove `401`/`403` or explicitly define a local authentication boundary.

### GAP-009: No explicit API contract artifact

- **Artifacts:** plan, specification, tasks
- **Issue:** Endpoints are documented in prose, but no machine-readable contract or endpoint inventory is produced.
- **Impact:** Frontend/backend contract drift is likely.
- **Resolution:** Add an OpenAPI contract artifact and contract-validation tasks.

### GAP-010: No database schema artifact

- **Artifacts:** specification, plan, tasks
- **Issue:** The data model is textual, but no schema diagram or migration contract exists.
- **Impact:** Repository and migration tasks can implement incompatible relationships.
- **Resolution:** Add a schema diagram or database design artifact before migration implementation.

### GAP-011: Requirement mapping is malformed

- **Artifacts:** tasks
- **Issue:** Requirement rows contain an initial task range followed by a second expanded task list.
- **Impact:** The mapping is duplicated and difficult to validate.
- **Resolution:** Keep one canonical task list per requirement and validate it against the checkpoint.

### GAP-012: No explicit configuration contract test

- **Artifacts:** specification, tasks
- **Issue:** T041 claims API contract coverage, but no task explicitly validates `GET`, `PUT`, and `POST /validate` status/error behavior.
- **Impact:** Configuration API behavior can drift.
- **Resolution:** Add endpoint-specific contract assertions to T041 or T017.

### GAP-013: No explicit report-file storage task

- **Artifacts:** specification, plan, tasks
- **Issue:** T055 stores Markdown in PostgreSQL, but no task creates the configured output file.
- **Impact:** Manual and scheduled report storage requirements are incomplete.
- **Resolution:** Add a report-output persistence task to feature 4.

### GAP-014: No report deletion endpoint in specification

- **Artifacts:** specification, tasks
- **Issue:** Data retention says deletion is available, but no endpoint or UI task defines deletion.
- **Impact:** The retention behavior is not implementable from the specification.
- **Resolution:** Add delete behavior to the specification or remove deletion from tasks.

### GAP-015: T058 route task is broader than its title

- **Artifacts:** tasks
- **Issue:** The title says generation/detail/list/Markdown/deletion, while the description also mentions status/cancellation.
- **Impact:** Ownership remains ambiguous despite the `generations.ts` statement.
- **Resolution:** Remove status/cancellation from T058 and ensure T014 owns those routes.

### GAP-016: T080 is too broad

- **Artifacts:** plan, tasks
- **Issue:** A single task integrates every frontend/backend feature and depends on all feature tasks.
- **Impact:** It cannot provide an independently testable integration increment.
- **Resolution:** Split integration by feature or define explicit integration checkpoints after each feature.

### GAP-017: T091 traceability is not independently verifiable

- **Artifacts:** tasks, checkpoints
- **Issue:** The task requires test mapping but the requirement mapping is inconsistent.
- **Impact:** Traceability can report success without evidence.
- **Resolution:** Validate task IDs, test IDs, requirement IDs, and checkpoint entries with an automated check.

### GAP-018: T092 documentation has no dependency

- **Artifacts:** tasks
- **Issue:** Documentation can begin before configuration and API behavior are stable.
- **Impact:** It may require repeated rework.
- **Resolution:** Keep it parallel for setup documentation, but add a final documentation verification dependency on T094 or a pre-release review task.

### GAP-019: T093 checklist is not evidence-producing

- **Artifacts:** tasks
- **Issue:** The checklist is created before final validation and has no evidence artifact.
- **Impact:** Completion can be asserted without proof.
- **Resolution:** Add a release-evidence artifact or make T093 depend on T094, with a final sign-off task afterward.

### GAP-020: Live Jira smoke test is optional but no fixture contract exists

- **Artifacts:** specification, tasks
- **Issue:** T085 does not define required Jira project, custom fields, sprint data, or cleanup.
- **Impact:** The smoke test may be impossible to reproduce.
- **Resolution:** Add a live-test fixture contract and cleanup procedure.

## Contradictions

### CTR-001: Local-only application vs authentication status codes

- **Conflict:** The specification excludes application authentication but defines `401` and `403`.
- **Resolution:** Remove those statuses or add an explicit local authentication boundary.

### CTR-002: Immutable report evidence vs mutable issue associations

- **Conflict:** The specification requires immutable report evidence, while the data model still links reports to mutable `Issue` records through `ReportIssue`.
- **Resolution:** Store report-specific issue snapshots and make report evidence immutable.

### CTR-003: Manual output vs database-only report storage

- **Conflict:** The specification requires drafts in a configured output directory, but tasks primarily persist Markdown in PostgreSQL.
- **Resolution:** Add filesystem output persistence and verify it independently.

### CTR-004: One active generation vs scheduled/manual retries

- **Conflict:** One generation may run at a time, but retry behavior is not explicitly serialized with the original run.
- **Resolution:** Define retry as a new lifecycle record after the failed run releases the lock.

### CTR-005: Report deletion vs immutable report provenance

- **Conflict:** Reports are intended to preserve provenance, while tasks add deletion without defining whether provenance is retained.
- **Resolution:** Define deletion semantics and whether an audit tombstone remains.

### CTR-006: Required source failure vs optional enrichment failure

- **Conflict:** The specification distinguishes required and optional failures, but the task set does not identify which report sections are optional.
- **Resolution:** Add a source/section criticality matrix to configuration and generation tasks.

## Missing Artifacts

| Artifact | Why it is needed |
|---|---|
| `spec/openapi.yaml` | Defines exact API paths, request schemas, responses, status codes, and errors. |
| `spec/database-schema.md` | Defines table relationships, constraints, indexes, and deletion behavior. |
| `spec/source-section-criticality.md` | Defines required versus optional Jira data for each report section. |
| `spec/jira-field-mapping.md` | Defines supported Jira field types and custom-field mapping rules. |
| `spec/test-fixture-contract.md` | Defines deterministic Jira fixtures and live smoke-test prerequisites. |
| `spec/release-evidence.md` | Records evidence for every requirement and success criterion. |
| `server/src/config/environment.example` or `.env.example` | Documents required environment variables without secrets. |
| `docker-compose.yml` and container health contract | Defines frontend/backend/database startup and networking behavior. |

## Recommended Task Changes

1. Add retry endpoint task and explicit retry lifecycle tests.
2. Add configured-output-directory persistence task.
3. Reorder exception migration/repository tasks before exception capture.
4. Add source-status dependency to Dashboard tasks.
5. Correct Docker Compose/Dockerfile dependency ordering.
6. Resolve report deletion scope in the specification or remove deletion tasks.
7. Add report comparison task or remove comparison from UI requirements.
8. Remove `401`/`403` from the local-only API contract or define authentication.
9. Add OpenAPI and database schema artifacts.
10. Split T080 into feature-level integration checkpoints.
11. Add source-section criticality and Jira field-mapping artifacts.
12. Add live Jira fixture contract and cleanup procedure.
13. Normalize requirement mapping into one task list per requirement.
14. Make traceability testable by validating task IDs, test IDs, and checkpoint entries.
15. Add explicit report-specific immutable evidence model and tests.

## Readiness Verdict

**Not ready for implementation.** The task structure is comprehensive, but the identified gaps can cause incorrect persistence, incomplete API behavior, inconsistent dependencies, and unverifiable acceptance evidence. Resolve the critical gaps and update the specification, plan, tasks, and checkpoints together before implementation begins.
