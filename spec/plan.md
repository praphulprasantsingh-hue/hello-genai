# Implementation Plan: Jira Weekly Status Report Generator

> Governed by: `./constitution.md`  
> Based on: `./specification.md` and `./clarify.md`

**Feature Branch**: `001-weekly-status-report`  
**Created**: 2026-12-11  
**Status**: Draft

## 1. Plan Summary

Build a local, single-user Jira status-report application in phased increments. The prototype will use React 18.3 with Vite 5, TypeScript 5, Node.js 26.15.0 LTS, Express 4, PostgreSQL 15, Docker, and Docker Compose.

The implementation follows four phases:

1. Build the backend foundation, database, and API skeleton.
2. Build the frontend foundation, UI skeleton, and routing.
3. Implement one feature slice at a time across backend and frontend.
4. Integrate the complete application and validate it against the specification.

Confluence, application authentication, localization, automated retention, formal accessibility certification, and formal load testing are out of scope.

## 2. Architecture

### Runtime Components

- `client/`: React UI for configuration, generation, review, data quality, and report history.
- `server/`: Express API, Jira integration, report domain logic, persistence, rendering, and scheduling.
- `shared/`: shared request, response, and domain contracts.
- `server/src/config/`: environment and non-sensitive configuration handling.
- `server/src/jira/`: Jira REST client, JQL validation, field discovery, and response mapping.
- `server/src/models/`: persistence and domain models.
- `server/src/services/`: report orchestration, metrics, RAG, carry-over, and data-quality logic.
- `server/src/renderers/`: deterministic Markdown rendering.
- `server/src/routes/`: REST API endpoints.
- `server/src/middleware/`: request IDs, validation, errors, and security controls.
- `server/src/scheduler/`: local weekly scheduling and retry handling.
- `server/tests/`: unit, integration, route, and contract tests.
- `docker-compose.yml`: local frontend, backend, and PostgreSQL services.

### Architecture Decisions

- **ADR-001: Local single-instance runtime:** The prototype runs one backend instance and one in-process report-generation worker. Distributed queues and multi-instance coordination are out of scope.
- **ADR-002: Durable generation lifecycle:** Report-generation state is persisted in PostgreSQL so progress, cancellation, restart recovery, and idempotency survive backend restarts.
- **ADR-003: Immutable report evidence:** Every report stores a report-specific normalized snapshot. Rendering reads that snapshot rather than mutable issue records.
- **ADR-004: Configuration immutability:** Reports reference a specific immutable configuration revision. Configuration updates require a current revision number and reject stale writes with `409 Conflict`.
- **ADR-005: Jira adapter boundary:** Jira retrieval is isolated behind a paginated adapter with deterministic ordering, bounded concurrency, timeout, retry, and partial-response rules.
- **ADR-006: Local deployment:** Docker Compose provides frontend, backend, and PostgreSQL services on a loopback-only host boundary. PostgreSQL uses a named volume.
- **ADR-007: Server-state client:** React uses a server-state library for API data and local React state for UI-only state. A global Redux-style store is not required.

### Core Flow

1. Load and validate environment variables and non-sensitive configuration.
2. Validate Jira connectivity, JQL, and custom-field mappings.
3. Retrieve Jira projects, boards, sprints, issues, and epics.
4. Normalize and deduplicate records into the report domain model.
5. Capture an immutable report-specific normalized source snapshot.
6. Calculate KPIs, RAG status, carry-over, velocity, risks, blockers, and milestones.
7. Render the ordered Markdown report and record data-quality exceptions.
8. Persist report provenance and structured report data.
9. Persist generation lifecycle state and present the report through the API and React review UI.
10. Permit export only after the report reaches `Reviewed`.

## 3. Delivery Phases

### Plan Item Index

- **1.1** Workspace and backend tooling
- **1.2** Database foundation
- **1.3** API skeleton
- **1.4** Shared contracts
- **1.5** Configuration and security foundation
- **2.1** Frontend tooling
- **2.2** Routing and page skeletons
- **2.3** UI components
- **2.4** API client and state
- **3.1** Configuration and Jira connectivity
- **3.2** Jira normalization and provenance
- **3.3** Metrics, RAG, and report rendering
- **3.4** Report generation and lifecycle
- **3.5** Report review and export
- **3.6** Data quality and source status
- **3.7** Report history and dashboard
- **3.8** Weekly scheduling
- **4.1** Cross-feature integration
- **4.2** End-to-end validation
- **4.3** Security, accessibility, and performance
- **4.4** Release readiness

### Phase 1: Backend Setup

**Goal:** Establish the backend runtime, database, migrations, configuration, and API skeleton.

**Work items**

- Initialize root workspace scripts and backend package configuration.
- Configure TypeScript for `server` and `shared`.
- Add the Express application entry point and health endpoint.
- Add PostgreSQL 15 to Docker Compose.
- Add environment-variable templates without secrets.
- Add backend linting, formatting, test runners, and build commands.
- Add database migration tooling and initial migration structure.
- Add the initial database schema for configuration, configuration revisions, reports, and report-generation lifecycle records.
- Add repository interfaces and persistence adapters.
- Add API routing, request IDs, validation, and centralized error handling.
- Add shared API request, response, error, generation lifecycle, and domain contracts.
- Add a non-sensitive configuration loader and startup validation.
- Add a Jira REST client skeleton with authentication, timeout, request IDs, and error mapping.
- Add placeholder routes for configuration, reports, source status, exceptions, and health.
- Add report-generation status and cancellation route placeholders.
- Add backend unit, route, migration, and contract test scaffolding.
- Add repository ignore rules for dependencies, generated reports, local database data, and secrets.
- Add request logging that excludes authorization data and credentials.

**Deliverables**

- One-command local startup for backend and PostgreSQL.
- Successful backend build, database startup, migration, and health check.
- API skeleton with stable response and error contracts.
- Durable report-generation lifecycle schema and repository.
- Documented environment variables and local setup.

**Requirements covered**

- REQ-001, REQ-003, REQ-004, REQ-036, REQ-037, REQ-049
- Constitution: technology stack, folder structure, coding standards, delivery, and security

**Exit criteria**

- Backend `npm` scripts build and test the server.
- Docker Compose starts PostgreSQL and the backend.
- `/api/health` reports application and database readiness.
- API routes return the documented response/error envelope.
- Generation lifecycle records can be created, queried, cancelled, and recovered.
- Database migrations run cleanly and can be upgraded.
- No secret values appear in source or logs.

### Phase 2: Frontend Setup

**Goal:** Establish the React application, UI skeleton, shared frontend contracts, and routing.

**Work items**

- Initialize the Vite and React 18.3 application.
- Configure TypeScript and shared frontend contracts.
- Add application layout and navigation.
- Add routes for Dashboard, Configuration, Report Generation, Report Review, Data Quality, and Report History.
- Add route-level loading, error, and empty states.
- Add reusable UI components for page headers, status badges, warning panels, tables, dialogs, and form fields.
- Add API client infrastructure with request IDs, error mapping, and typed responses.
- Add typed generation-status and cancellation client operations.
- Add frontend state management for configuration, reports, generation status, exceptions, and history.
- Use server-state caching for API resources and local React state for UI-only state.
- Add placeholder screens for every required route.
- Add frontend linting, formatting, test runners, and build scripts.
- Add keyboard-operable controls, semantic labels, visible focus, and status announcements.
- Add responsive layouts for desktop and standard tablet widths.
- Add frontend component and route tests.

**Deliverables**

- A runnable React application with all required routes.
- Typed API client and shared contracts.
- Reusable UI skeleton and consistent loading/error/empty states.
- Keyboard-operable and responsive base layouts.

**Requirements covered**

- REQ-028, REQ-032
- Constitution: UI, coding standards, and accessibility

**Exit criteria**

- Every required route renders without runtime errors.
- Navigation and route guards behave consistently.
- Shared API types compile with backend contracts.
- Loading, error, and empty states are available for each route.
- Frontend tests and production build pass.

### Phase 3: Feature Implementation

**Goal:** Implement each product feature as an independently testable backend-and-frontend slice.

**Work items**

- Implement features in this order:
  1. Configuration and Jira connectivity
  2. Jira normalization and provenance
  3. Metrics, RAG, and report rendering
  4. Report generation and lifecycle
  5. Report review and export
  6. Data-quality exceptions
  7. Report history
  8. Weekly scheduling
- For each feature:
  - Define or confirm the API contract.
  - Implement the backend service and persistence behavior.
  - Implement the corresponding API endpoint.
  - Implement the frontend screen or component behavior.
  - Add unit, integration, API, and UI tests.
  - Validate the feature against its linked requirements.
  - Complete the feature before beginning the next one.
- Use a report-specific normalized snapshot as the sole rendering input after Jira retrieval completes.
- Persist report-generation state transitions and worker progress in PostgreSQL.
- Implement a database-backed single-instance lock for generation and scheduling.
- Recover interrupted `Queued` or `Running` generations after a backend restart according to their persisted state.
- Implement environment-based Jira credentials, connectivity checks, JQL validation, and field discovery.
- Implement immutable configuration revisions and configuration validation.
- Implement Jira issue, sprint, epic, and custom-field retrieval.
- Implement Jira pagination with deterministic ordering, bounded concurrency, retryable status handling, and a 30-second request timeout.
- Implement normalized issue, sprint, milestone, and source snapshot models.
- Implement status-category mapping, deduplication, SAP mappings, team filtering, and blocker detection.
- Implement reporting-period, sprint, carry-over, velocity, aging, RAG, KPI, and workload calculations.
- Implement deterministic Markdown rendering, escaping, links, and missing-data states.
- Implement report generation lifecycle, idempotency, cancellation, retry, review states, and export gating.
- Implement `GET /api/reports/generations/{generationId}` and `POST /api/reports/generations/{generationId}/cancel`.
- Implement report history, source status, and data-quality views.
- Implement local weekly scheduling, missed-run recording, overlap prevention, and one automatic retry.
- Persist scheduler state and use a database-backed lock so restart and overlap behavior is deterministic.

**Deliverables**

- One completed and tested feature slice at a time.
- Complete configuration, Jira integration, report calculation, report generation, review/export, exceptions, history, and scheduling workflows.
- End-to-end behavior for each feature across API and UI.

**Requirements covered**

- REQ-001 through REQ-050, except out-of-scope REQ-051 through REQ-053
- Success criteria SC-001 through SC-012

**Exit criteria**

- Each feature has passing backend, API, and frontend tests.
- Every feature is traceable to a requirement.
- Reports reproduce from immutable normalized source snapshots.
- Generation lifecycle state survives backend restart and cancellation is observable through the API.
- The complete feature set is available through the UI and API.

### Phase 4: Integration and Testing

**Goal:** Integrate all feature slices and validate the complete prototype against the specification.

**Work items**

- Integrate frontend and backend through the finalized API contracts.
- Verify report-specific snapshots are immutable and rendering does not read mutable issue records.
- Run complete database migration and upgrade tests.
- Run the complete frontend, backend, API, and database test suites.
- Run end-to-end tests for configuration, generation, review, export, exceptions, history, and scheduling.
- Run a live Jira smoke test using a non-production project when credentials are available.
- Verify report output against all required sections and Markdown escaping.
- Verify empty periods, partial failures, duplicate issues, missing fields, and unavailable metrics.
- Verify RAG, KPI, carry-over, velocity, sprint, milestone, and workload calculations.
- Verify report reproducibility from immutable source snapshots.
- Verify credential exclusion in logs, database, reports, tests, and API responses.
- Verify output permissions and deterministic filenames.
- Verify 2,000-issue target and 30-second source timeout behavior.
- Measure generation time, peak memory, Jira request count, and report size with a 2,000-issue fixture.
- Enforce a 60-second generation target, a documented memory ceiling, and a configured maximum Jira request count.
- Verify keyboard operation, semantic labels, visible focus, and status announcements.
- Run a final requirements traceability and acceptance-criteria review.
- Update README, setup, configuration, schedule, and troubleshooting documentation.

**Deliverables**

- A fully integrated local application.
- Durable generation lifecycle, restart recovery, cancellation, and configuration concurrency behavior.
- Complete automated and end-to-end validation evidence.
- Security, privacy, performance-target, accessibility, and traceability checks.
- Release-ready setup and operational documentation.

**Requirements covered**

- REQ-001 through REQ-050
- SC-001 through SC-012

**Exit criteria**

- All in-scope automated and end-to-end tests pass.
- No credentials or personal contact details are exposed.
- All success criteria are demonstrated or have documented evidence.
- No unresolved clarification markers remain.
- Report reproducibility, configuration concurrency, scheduler locking, and Jira adapter limits are verified.
- The prototype starts through Docker Compose and supports the complete workflow.

## 4. Milestones

| Milestone | Target Phase | Acceptance Evidence |
|---|---|---|
| M1: Backend foundation ready | Phase 1 | Backend builds; database migrates; API skeleton and health endpoint pass |
| M2: Frontend shell ready | Phase 2 | All routes render; API client types compile; UI skeleton tests pass |
| M3: Configuration feature complete | Phase 3 | Jira configuration, connectivity, JQL, and field mappings pass |
| M4: Report generation feature complete | Phase 3 | Jira data, calculations, Markdown, and provenance pass |
| M5: Review and history features complete | Phase 3 | Review workflow, export gating, exceptions, and history pass |
| M6: Scheduling feature complete | Phase 3 | Schedule, retry, overlap, and missed-run behavior pass |
| M7: Prototype release ready | Phase 4 | Full integration, security, acceptance, and traceability checks pass |

## 5. Dependencies and Sequencing

- Phase 2 depends on the API contracts and shared types established in Phase 1.
- Phase 3 depends on the backend and frontend foundations from Phases 1 and 2.
- Phase 4 depends on completion of all feature slices in Phase 3.
- Report-generation lifecycle and immutable snapshot contracts must be agreed before Phase 3 report-generation work begins.

Parallel work is allowed only where it does not change shared contracts:

- Frontend component scaffolding can begin after API contracts are agreed.
- Test fixtures can be developed alongside Jira mapping.
- Documentation can be updated throughout implementation.

## 6. Risk Register

| Risk | Mitigation |
|---|---|
| Jira custom-field identifiers differ between instances | Validate mappings against Jira metadata before configuration is saved |
| Jira API pagination or rate limits affect completeness | Implement pagination, request IDs, timeout handling, and partial-data exceptions |
| Sprint or status transitions are inconsistent | Use Jira status categories and explicit transition rules in fixtures |
| Report calculations are nondeterministic | Centralize sorting, timezone handling, and calculation rule versions |
| Report content changes after generation | Render only from immutable report-specific normalized snapshots |
| A generation is lost or duplicated after restart | Persist lifecycle state and enforce a database-backed single-instance lock |
| Configuration changes race with generation | Use immutable revisions and optimistic-concurrency checks |
| Jira pagination or rate limits produce incomplete data | Use deterministic pagination, bounded concurrency, retries, and partial-data exceptions |
| Credentials leak through logs or errors | Use secret-safe logging, redaction tests, and security assertions |
| Large Jira responses degrade generation | Enforce 2,000-issue target, pagination, bounded processing, and timeout tests |
| Report review or export state becomes inconsistent | Enforce a state machine and server-side export validation |
| Database schema changes cause migration failures | Use forward migrations and test clean and upgrade database paths |

## 7. Test Strategy

### Unit Tests

- Configuration validation
- Time-zone and reporting-period boundaries
- Jira field mapping
- Issue normalization and deduplication
- Sprint, carry-over, velocity, aging, and RAG rules
- Markdown rendering and escaping
- Missing-data state transitions

### Integration Tests

- Jira authentication and API pagination
- JQL validation
- Database migrations and repositories
- Report generation from mocked Jira responses
- Report-generation lifecycle, restart recovery, cancellation, and idempotency
- Configuration revision concurrency
- Source snapshot reproduction
- Scheduling, retry, overlap, and missed-run behavior

### API Tests

- Request validation
- Stable response and error schemas
- Status codes
- Pagination
- Generation lifecycle
- Idempotency and cancellation
- Generation status and cancellation endpoints
- Review-state enforcement

### UI Tests

- Configuration validation
- Generation progress and failure states
- Report section rendering
- Data-quality exceptions
- Review workflow
- Export gating
- History and empty states
- Generation status and cancellation
- Keyboard operation and status announcements

### Security Tests

- Credentials absent from logs, responses, reports, database, and test fixtures
- Output permissions are restricted to the local user
- Authorization headers are never persisted
- Invalid or malformed input cannot expose internal details

## 8. Requirement Traceability

| Requirement Group | Implementation Phase |
|---|---|
| Backend foundation and API contracts: REQ-001 through REQ-004, REQ-036, REQ-037, REQ-049 | Phase 1 |
| Frontend shell and routing: REQ-028, REQ-032 | Phase 2 |
| Configuration and Jira connectivity: REQ-001 through REQ-004, REQ-024, REQ-040, REQ-049 | Phase 3 |
| Reporting period and issue scope: REQ-005 through REQ-011 | Phase 3 |
| Risks, blockers, milestones, and KPIs: REQ-012 through REQ-017, REQ-046, REQ-047 | Phase 3 |
| Privacy and missing-data behavior: REQ-018 through REQ-023, REQ-034, REQ-038, REQ-039 | Phase 3 |
| Report format and provenance: REQ-025 through REQ-032, REQ-048 | Phase 3 |
| Failure handling and operations: REQ-029, REQ-035, REQ-037, REQ-050 | Phase 3 |
| End-to-end acceptance: SC-001 through SC-012 | Phase 4 |
| Out-of-scope requirements: REQ-051 through REQ-053 | No implementation |

## 9. Out-of-Scope Items

- Confluence integration
- Application-user authentication and authorization
- Localization beyond English
- Automated report distribution
- Jira or Confluence write operations
- Automated retention, archival, or anonymization
- Formal accessibility certification
- Formal load testing and multi-user concurrency
- OAuth, API versioning, cross-origin support, distributed queues, and distributed cancellation

## 10. Definition of Done

A phase is complete when:

- All phase work items are implemented.
- Relevant automated tests pass.
- Requirement traceability is updated.
- Security and privacy checks pass.
- Documentation is updated.
- No new unresolved specification questions are introduced.
- The phase exit criteria are demonstrated.

The prototype is complete when all in-scope requirements and success criteria are validated, the application runs locally through Docker Compose, and a Jira-backed report can be generated, reviewed, and exported without automatic distribution.
