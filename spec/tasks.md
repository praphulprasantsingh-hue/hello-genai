# Tasks: Jira Weekly Status Report Generator

> Governed by: `./constitution.md`
> Source plan: `./plan.md`
> Source specification: `./specification.md`

**Status**: Complete
**Total tasks**: 94

## Task Conventions

- `[P]` means the task can run in parallel with other `[P]` tasks that have no shared file or dependency.
- `[US1]` through `[US6]` map tasks to the specification user stories.
- `[Plan:X.Y]` maps a task to a plan item.
- A task is complete only when every acceptance criterion is met.

## Phase 1: Backend Setup

**Purpose**: Establish the backend runtime, database, API contracts, and durable generation foundation.

### 1.1 Workspace and Backend Tooling

- [x] T001 [P] [Plan:1.1] Create the backend workspace structure in `server/src/`, `server/tests/`, and `shared/` with package boundaries matching `spec/plan.md`.
  - **Title**: Create the backend workspace structure
  - **Description**: Create the backend workspace structure in `server/src/`, `server/tests/`, and `shared/` with package boundaries matching `spec/plan.md`.
  - **Acceptance**: The directories exist, each package has a clear boundary, and no application implementation is added.
  - **Dependencies**: None
- [x] T002 [P] [Plan:1.1] Initialize `server/package.json` and `shared/package.json` with TypeScript 5, Express 4, test, lint, format, build, and type-check scripts.
  - **Title**: Initialize `server/package.json` and `shared/package.json` with TypeScript 5, Express 4, test, lint, format, build, and type-check scripts
  - **Description**: Initialize `server/package.json` and `shared/package.json` with TypeScript 5, Express 4, test, lint, format, build, and type-check scripts.
  - **Acceptance**: Dependency installation succeeds and `npm run build`, `npm test`, `npm run lint`, and `npm run typecheck` are defined.
  - **Dependencies**: T001
- [x] T003 [P] [Plan:1.1] Add `tsconfig.json` files for `server/` and `shared/` with strict TypeScript settings and cross-package path mappings.
  - **Title**: Add `tsconfig.json` files
  - **Description**: Add `tsconfig.json` files for `server/` and `shared/` with strict TypeScript settings and cross-package path mappings.
  - **Acceptance**: Both packages compile with strict type checking and no unresolved package imports.
  - **Dependencies**: T002
- [x] T004 [P] [Plan:1.1] Add repository ignore rules for dependencies, generated reports, local database data, environment secrets, coverage output, and build artifacts.
  - **Title**: Add repository ignore rules for dependencies, generated reports, local database data, environment secrets, coverage output, and build artifacts
  - **Description**: Add repository ignore rules for dependencies, generated reports, local database data, environment secrets, coverage output, and build artifacts.
  - **Acceptance**: A test secret, generated report, dependency directory, and database volume are excluded from Git.
  - **Dependencies**: T001

### 1.2 Database Foundation

- [x] T005 [Plan:1.2] Add PostgreSQL 15 and the backend service to `docker-compose.yml` with loopback-only host bindings, health checks, and a named database volume.
  - **Title**: Add PostgreSQL 15 and the backend service
  - **Description**: Add PostgreSQL 15 and the backend service to `docker-compose.yml` with loopback-only host bindings, health checks, and a named database volume.
  - **Acceptance**: `docker compose up` starts PostgreSQL and the backend, both health checks pass, and database data survives container recreation.
  - **Dependencies**: T001, T002
- [x] T006 [Plan:1.2] Add `server/Dockerfile` for the backend with a non-root runtime user, production build, and health check.
  - **Title**: Add backend container image
  - **Description**: Add `server/Dockerfile` with dependency installation, TypeScript build, non-root runtime, and health check.
  - **Acceptance**: The backend image builds, starts without root privileges, and passes the container health check.
  - **Dependencies**: T002, T003
- [x] T007 [Plan:1.2] Add migration tooling and initial migrations in `server/migrations/` for configuration, configuration revisions, reports, and report-generation lifecycle records.
  - **Title**: Add migration tooling and initial migrations
  - **Description**: Add migration tooling and initial migrations in `server/migrations/` for configuration, configuration revisions, reports, and report-generation lifecycle records.
  - **Acceptance**: Migrations run on a clean database, can be upgraded, and define unique, foreign-key, and status constraints.
  - **Dependencies**: T005
- [x] T008 [Plan:1.2] Add repository interfaces and PostgreSQL adapters under `server/src/models/` for configuration, configuration revisions, reports, and generation lifecycle records.
  - **Title**: Add repository interfaces and PostgreSQL adapters under `server/src/models/` for configuration, configuration revisions, reports, and generation lifecycle records
  - **Description**: Add repository interfaces and PostgreSQL adapters under `server/src/models/` for configuration, configuration revisions, reports, and generation lifecycle records.
  - **Acceptance**: Repository methods are typed, use parameterized queries, and have integration tests for create/read/update/delete behavior.
  - **Dependencies**: T007
- [x] T009 [Plan:1.2] Add database transaction and connection lifecycle helpers in `server/src/models/database.ts`.
  - **Title**: Add database transaction and connection lifecycle helpers
  - **Description**: Add database transaction and connection lifecycle helpers in `server/src/models/database.ts`.
  - **Acceptance**: Connections are released on success and failure, transactions roll back on errors, and connection errors are surfaced.
  - **Dependencies**: T007

### 1.3 API Skeleton

- [x] T010 [Plan:1.3] Create `server/src/app.ts` with Express setup, JSON parsing limits, request ID middleware, health routing, and centralized error handling.
  - **Title**: Create `server/src/app.ts` with Express setup, JSON parsing limits, request ID middleware, health routing, and centralized error handling
  - **Description**: Create `server/src/app.ts` with Express setup, JSON parsing limits, request ID middleware, health routing, and centralized error handling.
  - **Acceptance**: The app starts, assigns a request ID to every response, rejects oversized JSON, and returns the standard error envelope.
  - **Dependencies**: T001, T002
- [x] T011 [P] [Plan:1.3] Add request validation middleware in `server/src/middleware/validation.ts` using typed schemas for route inputs.
  - **Title**: Add request validation middleware
  - **Description**: Add request validation middleware in `server/src/middleware/validation.ts` using typed schemas for route inputs.
  - **Acceptance**: Invalid input returns `422` with field-specific errors and no internal details.
  - **Dependencies**: T010
- [x] T012 [P] [Plan:1.3] Add secret-safe logging middleware in `server/src/middleware/logging.ts` and `server/src/utils/logger.ts`.
  - **Title**: Add secret-safe logging middleware
  - **Description**: Add secret-safe logging middleware in `server/src/middleware/logging.ts` and `server/src/utils/logger.ts`.
  - **Acceptance**: Request IDs and response status codes are logged while authorization headers, tokens, and credentials are redacted.
  - **Dependencies**: T010
- [x] T013 [P] [Plan:1.3] Add placeholder routes in `server/src/routes/health.ts`, `configuration.ts`, `reports.ts`, `sources.ts`, and `exceptions.ts`.
  - **Title**: Add placeholder routes
  - **Description**: Add placeholder routes in `server/src/routes/health.ts`, `configuration.ts`, `reports.ts`, `sources.ts`, and `exceptions.ts`.
  - **Acceptance**: Every route returns the documented response envelope and no placeholder exposes sensitive internals.
  - **Dependencies**: T010, T015
- [x] T014 [Plan:1.3] Add generation status and cancellation routes in `server/src/routes/generations.ts`.
  - **Title**: Add generation status and cancellation routes
  - **Description**: Add generation status and cancellation routes in `server/src/routes/generations.ts`.
  - **Acceptance**: `GET /api/reports/generations/{generationId}` and `POST /api/reports/generations/{generationId}/cancel` are registered with documented validation.
  - **Dependencies**: T010, T015, T016
  - **Ownership**: Canonical generation lifecycle routes; `server/src/routes/reports.ts` delegates to this router.

### 1.4 Shared Contracts

- [x] T015 [P] [Plan:1.4] Add shared response, warning, error, pagination, and request-ID contracts in `shared/types/api.ts`.
  - **Title**: Add shared response, warning, error, pagination, and request-ID contracts
  - **Description**: Add shared response, warning, error, pagination, and request-ID contracts in `shared/types/api.ts`.
  - **Acceptance**: Both packages compile against the contracts and all API routes use them.
  - **Dependencies**: T002
- [x] T016 [P] [Plan:1.4] Add shared configuration, report, issue, sprint, milestone, KPI, exception, and generation lifecycle contracts in `shared/types/`.
  - **Title**: Add shared configuration, report, issue, sprint, milestone, KPI, exception, and generation lifecycle contracts
  - **Description**: Add shared configuration, report, issue, sprint, milestone, KPI, exception, and generation lifecycle contracts in `shared/types/`.
  - **Acceptance**: The contracts cover every field in the specification data model and contain no credential fields.
  - **Dependencies**: T002
- [x] T017 [Plan:1.4] Add API contract tests in `server/tests/contracts/api-contract.test.ts`.
  - **Title**: Add API contract tests
  - **Description**: Add API contract tests in `server/tests/contracts/api-contract.test.ts`.
  - **Acceptance**: Status codes, response envelopes, error shapes, pagination fields, and lifecycle states match the specification.
  - **Dependencies**: T015, T016
- [x] T018 [Plan:1.4] Implement shared pagination parsing and metadata in `server/src/middleware/pagination.ts`.
  - **Title**: Implement shared pagination
  - **Description**: Add pagination parsing, bounds validation, and metadata generation for report-history, exception, and source-status list endpoints.
  - **Acceptance**: Valid pagination returns `page`, `pageSize`, `totalItems`, and `totalPages`; invalid values return field-specific `422` errors.
  - **Dependencies**: T015, T016

### 1.5 Configuration and Security Foundation

- [x] T019 [Plan:1.5] Add environment loading and startup validation in `server/src/config/env.ts` and `server/src/config/config.ts`.
  - **Title**: Add environment loading and startup validation
  - **Description**: Add environment loading and startup validation in `server/src/config/env.ts` and `server/src/config/config.ts`.
  - **Acceptance**: Required non-secret settings and Jira environment variables are validated; missing values produce actionable non-sensitive errors.
  - **Dependencies**: T001, T002
- [x] T020 [P] [Plan:1.5] Add a Jira REST client skeleton in `server/src/jira/jira-client.ts` with authentication, timeout, request IDs, retry classification, and safe error mapping.
  - **Title**: Add a Jira REST client skeleton
  - **Description**: Add a Jira REST client skeleton in `server/src/jira/jira-client.ts` with authentication, timeout, request IDs, retry classification, and safe error mapping.
  - **Acceptance**: Requests use environment credentials, have a 30-second timeout, never log authorization headers, and classify retryable failures.
  - **Dependencies**: T019
- [x] T021 [P] [Plan:1.5] Add backend test scaffolding in `server/tests/setup.ts` and test fixtures without real credentials.
  - **Title**: Add backend test scaffolding
  - **Description**: Add backend test scaffolding in `server/tests/setup.ts` and test fixtures without real credentials.
  - **Acceptance**: Tests run in isolation, use deterministic time, and fail if credentials appear in logs or fixtures.
  - **Dependencies**: T001, T002

**Checkpoint**: Backend foundation complete when the server, database, migrations, API contracts, and lifecycle persistence pass Phase 1 exit criteria.

## Phase 2: Frontend Setup

**Purpose**: Establish the React application, routing, API client, reusable UI, and accessibility foundation.

### 2.1 Frontend Tooling

- [x] T022 [P] [Plan:2.1] Initialize `client/package.json`, Vite configuration, and React 18.3 entry files in `client/src/main.tsx` and `client/src/App.tsx`.
  - **Title**: Initialize `client/package.json`, Vite configuration, and React 18.3 entry files
  - **Description**: Initialize `client/package.json`, Vite configuration, and React 18.3 entry files in `client/src/main.tsx` and `client/src/App.tsx`.
  - **Acceptance**: The frontend builds and starts with strict TypeScript, lint, format, test, and production build scripts.
  - **Dependencies**: T015, T016
- [x] T023 [P] [Plan:2.1] Configure shared-contract imports and frontend path aliases in `client/tsconfig.json` and `client/vite.config.ts`.
  - **Title**: Configure shared-contract imports and frontend path aliases
  - **Description**: Configure shared-contract imports and frontend path aliases in `client/tsconfig.json` and `client/vite.config.ts`.
  - **Acceptance**: Frontend code compiles against `shared/types` without duplicated contract definitions.
  - **Dependencies**: T022, T016
- [x] T024 [P] [Plan:2.1] Add application layout and navigation in `client/src/components/AppLayout.tsx` and `client/src/components/AppNavigation.tsx`.
  - **Title**: Add application layout and navigation
  - **Description**: Add application layout and navigation in `client/src/components/AppLayout.tsx` and `client/src/components/AppNavigation.tsx`.
  - **Acceptance**: Navigation exposes all required routes, uses semantic landmarks, and remains usable by keyboard.
  - **Dependencies**: T022
- [x] T025 [P] [Plan:2.1] Add `client/Dockerfile` and add the frontend service to `docker-compose.yml` with loopback binding and a backend proxy.
  - **Title**: Add frontend container and Compose service
  - **Description**: Add `client/Dockerfile` and configure the frontend service in `docker-compose.yml` to proxy API requests to the backend.
  - **Acceptance**: The frontend image builds, the service starts through Compose, and browser requests reach the backend through the configured proxy.
  - **Dependencies**: T022, T005

### 2.2 Routing and Page Skeletons

- [x] T026 [P] [Plan:2.2] Add routes for Dashboard, Configuration, Report Generation, Report Review, Data Quality, and Report History in `client/src/routes.tsx`.
  - **Title**: Add routes for Dashboard, Configuration, Report Generation, Report Review, Data Quality, and Report History
  - **Description**: Add routes for Dashboard, Configuration, Report Generation, Report Review, Data Quality, and Report History in `client/src/routes.tsx`.
  - **Acceptance**: Every route renders its page, unknown routes show a not-found state, and route names are stable.
  - **Dependencies**: T022, T024
- [x] T027 [P] [Plan:2.2] Add placeholder pages in `client/src/pages/Dashboard.tsx`, `Configuration.tsx`, `ReportGeneration.tsx`, `ReportReview.tsx`, `DataQuality.tsx`, and `ReportHistory.tsx`.
  - **Title**: Add placeholder pages
  - **Description**: Add placeholder pages in `client/src/pages/Dashboard.tsx`, `Configuration.tsx`, `ReportGeneration.tsx`, `ReportReview.tsx`, `DataQuality.tsx`, and `ReportHistory.tsx`.
  - **Acceptance**: Each page renders its required page heading and has loading, error, and empty-state slots.
  - **Dependencies**: T026
- [x] T028 [P] [Plan:2.2] Add route-level loading and error boundaries in `client/src/components/RouteLoading.tsx` and `client/src/components/RouteError.tsx`.
  - **Title**: Add route-level loading and error boundaries
  - **Description**: Add route-level loading and error boundaries in `client/src/components/RouteLoading.tsx` and `client/src/components/RouteError.tsx`.
  - **Acceptance**: Loading and failure states are announced to assistive technology and do not expose internal errors.
  - **Dependencies**: T026

### 2.3 UI Components

- [x] T029 [P] [Plan:2.3] Add reusable page-header, status-badge, warning-panel, and empty-state components in `client/src/components/`.
  - **Title**: Add reusable page-header, status-badge, warning-panel, and empty-state components
  - **Description**: Add reusable page-header, status-badge, warning-panel, and empty-state components in `client/src/components/`.
  - **Acceptance**: Components have semantic markup, visible focus, and component tests for normal and error states.
  - **Dependencies**: T024
- [x] T030 [P] [Plan:2.3] Add reusable table, dialog, form field, and validation-message components in `client/src/components/`.
  - **Title**: Add reusable table, dialog, form field, and validation-message components
  - **Description**: Add reusable table, dialog, form field, and validation-message components in `client/src/components/`.
  - **Acceptance**: Components support keyboard interaction, labels, error associations, and responsive desktop/tablet layouts.
  - **Dependencies**: T024
- [x] T031 [P] [Plan:2.3] Add shared frontend styles and layout tokens in `client/src/styles/`.
  - **Title**: Add shared frontend styles and layout tokens
  - **Description**: Add shared frontend styles and layout tokens in `client/src/styles/`.
  - **Acceptance**: Required screens use consistent spacing, typography, focus, contrast, and responsive breakpoints.
  - **Dependencies**: T022

### 2.4 API Client and State

- [x] T032 [Plan:2.4] Add typed API client infrastructure in `client/src/api/client.ts` with request IDs, error mapping, and JSON handling.
  - **Title**: Add typed API client infrastructure
  - **Description**: Add typed API client infrastructure in `client/src/api/client.ts` with request IDs, error mapping, and JSON handling.
  - **Acceptance**: API errors map to the shared error contract and network failures produce a user-safe message.
  - **Dependencies**: T015, T022
- [x] T033 [P] [Plan:2.4] Add server-state hooks in `client/src/hooks/useConfiguration.ts`, `useReports.ts`, `useGeneration.ts`, `useExceptions.ts`, and `useSourceStatus.ts`.
  - **Title**: Add server-state hooks
  - **Description**: Add server-state hooks in `client/src/hooks/useConfiguration.ts`, `useReports.ts`, `useGeneration.ts`, `useExceptions.ts`, and `useSourceStatus.ts`.
  - **Acceptance**: Hooks use a server-state library, cache results, handle loading/errors, and avoid a global Redux store.
  - **Dependencies**: T032, T016
- [x] T034 [P] [Plan:2.4] Add typed generation status and cancellation operations in `client/src/api/generations.ts`.
  - **Title**: Add typed generation status and cancellation operations
  - **Description**: Add typed generation status and cancellation operations in `client/src/api/generations.ts`.
  - **Acceptance**: Status polling, cancellation, and failure states are typed and covered by tests.
  - **Dependencies**: T032, T016
- [x] T035 [P] [Plan:2.4] Add frontend test setup and API mocks in `client/tests/setup.ts` and `client/tests/mocks/`.
  - **Title**: Add frontend test setup and API mocks
  - **Description**: Add frontend test setup and API mocks in `client/tests/setup.ts` and `client/tests/mocks/`.
  - **Acceptance**: Component tests run deterministically and no live network calls occur.
  - **Dependencies**: T022

**Checkpoint**: Frontend foundation complete when all routes, shared contracts, API hooks, UI primitives, and accessibility checks pass.

## Phase 3: Feature Implementation

**Purpose**: Implement one independently testable feature slice at a time across backend and frontend.

### Feature 1: Configuration and Jira Connectivity

- [x] T036 [US3] [Plan:3.1] Implement configuration domain validation and immutable revision creation in `server/src/services/configuration-service.ts`.
  - **Title**: Implement configuration domain validation and immutable revision creation
  - **Description**: Implement configuration domain validation and immutable revision creation in `server/src/services/configuration-service.ts`.
  - **Acceptance**: Valid configuration creates a revision; invalid fields return field-specific errors; credentials are never persisted.
  - **Dependencies**: T019, T016
- [x] T037 [US3] [Plan:3.1] Implement configuration repositories and optimistic-concurrency updates in `server/src/models/configuration-repository.ts`.
  - **Title**: Implement configuration repositories and optimistic-concurrency updates
  - **Description**: Implement configuration repositories and optimistic-concurrency updates in `server/src/models/configuration-repository.ts`.
  - **Acceptance**: Stale updates return `409 Conflict`; a single active revision is enforced; revisions are immutable.
  - **Dependencies**: T007, T008
- [x] T038 [US3] [Plan:3.1] Implement `GET`, `PUT`, and `POST /validate` handlers in `server/src/routes/configuration.ts`.
  - **Title**: Implement `GET`, `PUT`, and `POST /validate` handlers
  - **Description**: Implement `GET`, `PUT`, and `POST /validate` handlers in `server/src/routes/configuration.ts`.
  - **Acceptance**: Routes use the shared contracts, validate input, and expose only non-sensitive configuration.
  - **Dependencies**: T036, T037, T015
- [x] T039 [US3] [Plan:3.1] Implement Jira connectivity, JQL, and custom-field mapping validation in `server/src/jira/`.
  - **Title**: Implement Jira connectivity, JQL, and custom-field mapping validation
  - **Description**: Implement Jira connectivity, JQL, and custom-field mapping validation in `server/src/jira/`.
  - **Acceptance**: Valid Jira data succeeds; authentication, invalid URL, invalid JQL, rate-limit, timeout, and field errors are distinguished.
  - **Dependencies**: T019, T020
- [x] T040 [US3] [Plan:3.1] Implement the Configuration screen in `client/src/pages/Configuration.tsx`.
  - **Title**: Implement the Configuration screen
  - **Description**: Implement the Configuration screen in `client/src/pages/Configuration.tsx`.
  - **Acceptance**: Users can edit, validate, save, and restore configuration; credentials are never shown or editable.
  - **Dependencies**: T032, T033, T038
- [x] T041 [US3] [Plan:3.1] Add configuration service, API contract, and UI tests in `server/tests/` and `client/tests/`.
  - **Title**: Add configuration service, API contract, and UI tests
  - **Description**: Add configuration service, API, and UI tests in `server/tests/` and `client/tests/`.
  - **Acceptance**: Valid and invalid configuration, concurrency conflicts, Jira validation, endpoint contracts, and UI field errors pass.
  - **Dependencies**: T036, T037, T038, T039, T040

### Feature 2: Jira Normalization and Provenance

- [x] T042 [US1] [Plan:3.2] Implement Jira pagination, deterministic ordering, bounded concurrency, retry classification, and partial-response handling in `server/src/jira/jira-client.ts`.
  - **Title**: Implement Jira pagination, deterministic ordering, bounded concurrency, retry classification, and partial-response handling
  - **Description**: Implement Jira pagination, deterministic ordering, bounded concurrency, retry classification, and partial-response handling in `server/src/jira/jira-client.ts`.
  - **Acceptance**: A mocked 2,000-issue dataset completes within the configured request limits; partial pages produce explicit exceptions.
  - **Dependencies**: T039
- [x] T043 [US1] [Plan:3.2] Implement Jira issue, sprint, epic, and custom-field mappers in `server/src/jira/mappers.ts`.
  - **Title**: Implement Jira issue, sprint, epic, and custom-field mappers
  - **Description**: Implement Jira issue, sprint, epic, and custom-field mappers in `server/src/jira/mappers.ts`.
  - **Acceptance**: All required fields map explicitly; missing values remain absent; unsupported fields fail validation.
  - **Dependencies**: T039
- [x] T044 [US1] [Plan:3.2] Add Jira normalization migrations in `server/migrations/` for issues, sprints, milestones, source snapshots, and report associations.
  - **Title**: Add Jira normalization migrations
  - **Description**: Add migrations for issues, sprints, milestones, source snapshots, and report associations with uniqueness and foreign-key constraints.
  - **Acceptance**: Migrations create all normalization tables, enforce issue-key uniqueness per source, and upgrade cleanly.
  - **Dependencies**: T007
- [x] T045 [US1] [Plan:3.2] Implement normalized issue, sprint, milestone, and source snapshot models in `server/src/models/`.
  - **Title**: Implement normalized issue, sprint, milestone, and source snapshot models
  - **Description**: Implement normalized issue, sprint, milestone, and source snapshot models in `server/src/models/`.
  - **Acceptance**: Models enforce issue-key deduplication, status categories, immutable snapshots, and secret-free persistence.
  - **Dependencies**: T007, T008, T016, T044

- [x] T046 [US1] [Plan:3.2] Implement normalization, team filtering, blocker detection, and data-quality exception capture in `server/src/services/jira-normalization-service.ts`.
  - **Title**: Implement normalization, team filtering, blocker detection, and data-quality exception capture
  - **Description**: Implement normalization, team filtering, blocker detection, and data-quality exception capture in `server/src/services/jira-normalization-service.ts`.
  - **Acceptance**: Duplicate issues are deduplicated, out-of-team assignees are excluded only from workload, and missing fields produce explicit exceptions.
  - **Dependencies**: T042, T043, T045
- [x] T047 [US1] [Plan:3.2] Implement source-status and exception endpoints in `server/src/routes/sources.ts` and `server/src/routes/exceptions.ts`.
  - **Title**: Implement source-status and exception endpoints
  - **Description**: Implement source-status and exception endpoints in `server/src/routes/sources.ts` and `server/src/routes/exceptions.ts`.
  - **Acceptance**: Source status and report exceptions are returned with non-sensitive, paginated data.
  - **Dependencies**: T046, T013
- [x] T048 [US1] [Plan:3.2] Add Jira normalization and provenance tests in `server/tests/integration/`.
  - **Title**: Add Jira normalization and provenance tests
  - **Description**: Add Jira normalization and provenance tests in `server/tests/integration/`.
  - **Acceptance**: Status categories, duplicates, partial responses, missing fields, SAP mappings, blockers, and snapshots pass.
  - **Dependencies**: T042, T043, T045, T046, T047

### Feature 3: Metrics, RAG, and Report Rendering

- [x] T049 [US4] [Plan:3.3] Implement reporting-period, sprint, carry-over, velocity, aging, and workload calculations in `server/src/services/report-metrics-service.ts`.
  - **Title**: Implement reporting-period, sprint, carry-over, velocity, aging, and workload calculations
  - **Description**: Implement reporting-period, sprint, carry-over, velocity, aging, and workload calculations in `server/src/services/report-metrics-service.ts`.
  - **Acceptance**: Boundary cases, time zones, sprint selection, carry-over, and issue-count velocity match the specification.
  - **Dependencies**: T046
- [x] T050 [US4] [Plan:3.3] Implement configurable RAG calculation with Red, Amber, then Green precedence in `server/src/services/rag-service.ts`.
  - **Title**: Implement configurable RAG calculation with Red, Amber, then Green precedence
  - **Description**: Implement configurable RAG calculation with Red, Amber, then Green precedence in `server/src/services/rag-service.ts`.
  - **Acceptance**: Red, Amber, Green, missing-data, and threshold boundary fixtures produce the documented result.
  - **Dependencies**: T049
- [x] T051 [US1] [Plan:3.3] Implement deterministic report grouping and sorting in `server/src/services/report-service.ts`.
  - **Title**: Implement deterministic report grouping and sorting
  - **Description**: Implement deterministic report grouping and sorting in `server/src/services/report-service.ts`.
  - **Acceptance**: Completed, in-progress, planned, risk, blocker, milestone, and workload records appear in the required sections and order.
  - **Dependencies**: T046, T049
- [x] T052 [US1] [Plan:3.3] Implement Markdown rendering and escaping in `server/src/renderers/markdown-renderer.ts`.
  - **Title**: Implement Markdown rendering and escaping
  - **Description**: Implement Markdown rendering and escaping in `server/src/renderers/markdown-renderer.ts`.
  - **Acceptance**: All required sections, metadata, links, missing-data labels, and warning states render deterministically.
  - **Dependencies**: T051, T016
- [x] T053 [US1] [Plan:3.3] Add metrics, RAG, grouping, and rendering tests in `server/tests/unit/`.
  - **Title**: Add metrics, RAG, grouping, and rendering tests
  - **Description**: Add metrics, RAG, grouping, and rendering tests in `server/tests/unit/`.
  - **Acceptance**: Identical input produces identical output and unavailable values are never rendered as zero.
  - **Dependencies**: T049, T050, T051, T052

### Feature 4: Report Generation and Lifecycle

- [x] T054 [US1] [Plan:3.4] Add report-evidence migrations in `server/migrations/` for report items, report milestones, KPI values, immutable report snapshots, and deletion constraints.
  - **Title**: Add report-evidence migrations
  - **Description**: Add migrations for report-specific immutable issue, milestone, KPI, and snapshot evidence with referential and immutability constraints.
  - **Acceptance**: Report evidence cannot be modified after creation, report deletion removes dependent evidence transactionally, and migrations upgrade cleanly.
  - **Dependencies**: T007, T045
- [x] T055 [US1] [Plan:3.4] Add report, report-item, KPI, source-snapshot, and local deletion persistence in `server/src/models/report-repository.ts`.
  - **Title**: Add report, report-item, KPI, and source-snapshot persistence
  - **Description**: Add report, report-item, KPI, and source-snapshot persistence in `server/src/models/report-repository.ts`.
  - **Acceptance**: Report data and immutable normalized snapshots are stored transactionally, linked to their configuration revision, and deleted with dependent evidence in one transaction.
  - **Dependencies**: T045, T007, T054

- [x] T056 [US1] [Plan:3.4] Implement durable generation lifecycle and idempotency in `server/src/services/report-generation-service.ts`.
  - **Title**: Implement durable generation lifecycle and idempotency
  - **Description**: Implement durable generation lifecycle and idempotency in `server/src/services/report-generation-service.ts`.
  - **Acceptance**: Queued, Running, Completed, Failed, and Cancelled states persist; retries with the same key return the existing result for 24 hours.
  - **Dependencies**: T055, T016
- [x] T057 [US1] [Plan:3.4] Implement a single-instance generation worker and database lock in `server/src/services/report-worker.ts`.
  - **Title**: Implement a single-instance generation worker and database lock
  - **Description**: Implement a single-instance generation worker and database lock in `server/src/services/report-worker.ts`.
  - **Acceptance**: One generation runs at a time, interrupted runs recover deterministically, and cancellation stops active Jira work.
  - **Dependencies**: T056
- [x] T058 [US1] [Plan:3.4] Implement generation, detail, list, Markdown, and local deletion routes in `server/src/routes/reports.ts`.
  - **Title**: Implement generation, detail, list, Markdown, and local deletion routes
  - **Description**: Implement generation, status, cancellation, detail, list, and Markdown routes in `server/src/routes/reports.ts`.
  - **Acceptance**: Routes implement documented status codes, pagination, lifecycle, idempotency, safe errors, and local deletion; status/cancellation are delegated to `generations.ts`.
  - **Dependencies**: T055, T056, T057
- [x] T059 [US1] [Plan:3.4] Implement the Report Generation screen in `client/src/pages/ReportGeneration.tsx`.
  - **Title**: Implement the Report Generation screen
  - **Description**: Implement the Report Generation screen in `client/src/pages/ReportGeneration.tsx`.
  - **Acceptance**: Users can start, poll, cancel, retry, and open completed reports with accessible progress and failure states.
  - **Dependencies**: T032, T033, T034, T058
- [x] T060 [US1] [Plan:3.4] Add generation lifecycle integration and UI tests in `server/tests/integration/` and `client/tests/`.
  - **Title**: Add generation lifecycle integration and UI tests
  - **Description**: Add generation lifecycle integration and UI tests in `server/tests/integration/` and `client/tests/`.
  - **Acceptance**: Restart recovery, cancellation, idempotency, failure handling, and UI state transitions pass.
  - **Dependencies**: T055, T056, T057, T058, T059

### Feature 5: Report Review and Export

- [x] T061 [US2] [Plan:3.5] Implement the report review state machine in `server/src/services/report-review-service.ts`.
  - **Title**: Implement the report review state machine
  - **Description**: Implement the report review state machine in `server/src/services/report-review-service.ts`.
  - **Acceptance**: Only Draft, Needs Correction, and Reviewed transitions are accepted; export is rejected until Reviewed.
  - **Dependencies**: T055
- [x] T062 [US2] [Plan:3.5] Implement review and Markdown export endpoints in `server/src/routes/reports.ts`.
  - **Title**: Implement review and Markdown export endpoints
  - **Description**: Implement review and Markdown export endpoints in `server/src/routes/reports.ts`.
  - **Acceptance**: Review records are persisted and export returns UTF-8 Markdown with a deterministic filename.
  - **Dependencies**: T058, T061
- [x] T063 [US2] [Plan:3.5] Implement local-user permission checks and overwrite confirmation in `server/src/services/report-export-service.ts`.
  - **Title**: Implement local-user permission checks and overwrite confirmation
  - **Description**: Implement local-user permission checks and overwrite confirmation in `server/src/services/report-export-service.ts`.
  - **Acceptance**: Output permissions are restricted to the local user and existing files are not overwritten without confirmation.
  - **Dependencies**: T062
- [x] T064 [US2] [Plan:3.5] Implement the Report Review screen in `client/src/pages/ReportReview.tsx`.
  - **Title**: Implement the Report Review screen
  - **Description**: Implement the Report Review screen in `client/src/pages/ReportReview.tsx`.
  - **Acceptance**: Users can inspect every report section, add notes, change review state, copy Markdown, and download only after review.
  - **Dependencies**: T059, T062
- [x] T065 [US2] [Plan:3.5] Add review and export tests in `server/tests/` and `client/tests/`.
  - **Title**: Add review and export tests
  - **Description**: Add review and export tests in `server/tests/` and `client/tests/`.
  - **Acceptance**: Invalid transitions, export gating, filename generation, overwrite behavior, and UI actions pass.
  - **Dependencies**: T061, T062, T063, T064

### Feature 6: Data Quality and Source Status

- [x] T066 [US2] [Plan:3.6] Add data-quality migration in `server/migrations/` for exception records and report association.
  - **Title**: Add data-quality migration
  - **Description**: Add a migration for data-quality exception records, report associations, indexes, and safe-message constraints.
  - **Acceptance**: Exceptions persist with report linkage and indexes, and credential-bearing messages are rejected by validation.
  - **Dependencies**: T007
- [x] T067 [US2] [Plan:3.6] Implement data-quality exception persistence and filtering in `server/src/models/data-quality-repository.ts`.
  - **Title**: Implement data-quality exception persistence and filtering
  - **Description**: Implement data-quality exception persistence and filtering in `server/src/models/data-quality-repository.ts`.
  - **Acceptance**: Exceptions include section, source, field, severity, status, and timestamps without credential data.
  - **Dependencies**: T046, T055, T066

- [x] T068 [US2] [Plan:3.6] Implement source-status and exception APIs in `server/src/routes/sources.ts` and `server/src/routes/exceptions.ts`.
  - **Title**: Implement source-status and exception APIs
  - **Description**: Implement source-status and exception APIs in `server/src/routes/sources.ts` and `server/src/routes/exceptions.ts`.
  - **Acceptance**: The API distinguishes complete, partial, unavailable, and no-data states and supports pagination.
  - **Dependencies**: T047, T067
- [x] T069 [US2] [Plan:3.6] Implement the Data Quality screen in `client/src/pages/DataQuality.tsx`.
  - **Title**: Implement the Data Quality screen
  - **Description**: Implement the Data Quality screen in `client/src/pages/DataQuality.tsx`.
  - **Acceptance**: Users can filter exceptions, inspect affected sections, retry generation, and navigate to configuration.
  - **Dependencies**: T033, T068
- [x] T070 [US2] [Plan:3.6] Add data-quality tests in `server/tests/` and `client/tests/`.
  - **Title**: Add data-quality tests
  - **Description**: Add data-quality tests in `server/tests/` and `client/tests/`.
  - **Acceptance**: Missing fields, partial responses, failed sources, no-data results, and safe messages pass.
  - **Dependencies**: T067, T068, T069

### Feature 7: Report History and Dashboard

- [x] T071 [US5] [Plan:3.7] Implement report-history queries and pagination in `server/src/models/report-repository.ts`.
  - **Title**: Implement report-history queries and pagination
  - **Description**: Implement report-history queries and pagination in `server/src/models/report-repository.ts`.
  - **Acceptance**: Reports can be filtered by period and status, ordered deterministically, and paginated.
  - **Dependencies**: T055
- [x] T072 [US5] [Plan:3.7] Implement the Report History screen in `client/src/pages/ReportHistory.tsx`.
  - **Title**: Implement the Report History screen
  - **Description**: Implement the Report History screen in `client/src/pages/ReportHistory.tsx`.
  - **Acceptance**: Users can filter, open, copy, download, and compare report metadata with a usable empty state.
  - **Dependencies**: T033, T071
- [x] T073 [US5] [Plan:3.7] Implement the Dashboard in `client/src/pages/Dashboard.tsx`.
  - **Title**: Implement the Dashboard
  - **Description**: Implement the Dashboard in `client/src/pages/Dashboard.tsx`.
  - **Acceptance**: Dashboard shows configuration readiness, source status, latest report, recent reports, and a generate action.
  - **Dependencies**: T032, T033, T071
- [x] T074 [US5] [Plan:3.7] Add history and dashboard tests in `client/tests/` and `server/tests/`.
  - **Title**: Add history and dashboard tests
  - **Description**: Add history and dashboard tests in `client/tests/` and `server/tests/`.
  - **Acceptance**: Pagination, filters, empty states, navigation, and latest-report data pass.
  - **Dependencies**: T071, T072, T073

### Feature 8: Weekly Scheduling

- [x] T075 [US6] [Plan:3.8] Add scheduler migration in `server/migrations/` for schedule state, missed runs, and generation locks.
  - **Title**: Add scheduler migration
  - **Description**: Add migrations for schedule configuration, missed-run records, and database-backed generation locks.
  - **Acceptance**: Scheduler state survives restart, only one active lock exists, and missed runs remain auditable.
  - **Dependencies**: T007
- [x] T076 [US6] [Plan:3.8] Implement persisted weekly schedule state and database lock in `server/src/scheduler/schedule-service.ts`.
  - **Title**: Implement persisted weekly schedule state and database lock
  - **Description**: Implement persisted weekly schedule state and database lock in `server/src/scheduler/schedule-service.ts`.
  - **Acceptance**: Schedule time and timezone persist; overlapping runs are prevented; state survives restart.
  - **Dependencies**: T007, T057, T075

- [x] T077 [US6] [Plan:3.8] Implement scheduled generation, missed-run recording, and one automatic retry in `server/src/scheduler/weekly-report-job.ts`.
  - **Title**: Implement scheduled generation, missed-run recording, and one automatic retry
  - **Description**: Implement scheduled generation, missed-run recording, and one automatic retry in `server/src/scheduler/weekly-report-job.ts`.
  - **Acceptance**: Scheduled and manual runs produce equivalent reports; missed runs are recorded without replay; failures retry once.
  - **Dependencies**: T056, T076
- [x] T078 [US6] [Plan:3.8] Add scheduling status and configuration to the Dashboard and Configuration screens.
  - **Title**: Add scheduling status and configuration to the Dashboard and Configuration screens
  - **Description**: Add scheduling status and configuration to the Dashboard and Configuration screens.
  - **Acceptance**: Users can see schedule status and failures without editing credentials.
  - **Dependencies**: T073, T076
- [x] T079 [US6] [Plan:3.8] Add scheduler integration tests in `server/tests/integration/`.
  - **Title**: Add scheduler integration tests
  - **Description**: Add scheduler integration tests in `server/tests/integration/`.
  - **Acceptance**: Timing, timezone, overlap, restart, missed-run, retry, and failure behavior pass.
  - **Dependencies**: T076, T077, T078

**Checkpoint**: Feature phase complete when every feature is independently testable and the complete workflow is available through the API and UI.

## Phase 4: Integration and Testing

**Purpose**: Integrate all feature slices and prove the prototype satisfies the specification.

### 4.1 Cross-Feature Integration

- [x] T080 [Plan:4.1] Integrate frontend and backend using finalized contracts in `client/src/api/` and `server/src/routes/`.
  - **Title**: Integrate frontend and backend using finalized contracts
  - **Description**: Integrate frontend and backend using finalized contracts in `client/src/api/` and `server/src/routes/`.
  - **Acceptance**: Every UI operation calls the documented endpoint and handles the shared response/error envelope.
  - **Dependencies**: T036-T079
- [x] T081 [Plan:4.1] Validate report-specific snapshot immutability in `server/src/services/report-service.ts` and `server/src/models/report-repository.ts`.
  - **Title**: Validate report-specific snapshot immutability
  - **Description**: Validate report-specific snapshot immutability in `server/src/services/report-service.ts` and `server/src/models/report-repository.ts`.
  - **Acceptance**: Updating mutable Jira records does not change an existing report or its rendered Markdown.
  - **Dependencies**: T052, T055
- [x] T082 [Plan:4.1] Run clean and upgrade database migration tests in `server/tests/integration/database-migrations.test.ts`.
  - **Title**: Run clean and upgrade database migration tests
  - **Description**: Run clean and upgrade database migration tests in `server/tests/integration/database-migrations.test.ts`.
  - **Acceptance**: Clean, upgrade, rollback, and repeated migration paths succeed without data loss.
  - **Dependencies**: T007

### 4.2 End-to-End Validation

- [x] T083 [Plan:4.2] Add end-to-end tests in `client/tests/e2e/` for configuration, generation, review, export, exceptions, history, and scheduling.
  - **Title**: Add end-to-end tests
  - **Description**: Add end-to-end tests in `client/tests/e2e/` for configuration, generation, review, export, exceptions, history, and scheduling.
  - **Acceptance**: The complete local workflow passes without live credentials or external network calls.
  - **Dependencies**: T036, T040, T059, T064, T069, T072, T077
- [x] T084 [Plan:4.2] Add deterministic Jira fixture coverage in `server/tests/fixtures/` for empty periods, duplicates, missing fields, partial failures, status boundaries, RAG cases, and milestones.
  - **Title**: Add deterministic Jira fixture coverage
  - **Description**: Add deterministic Jira fixture coverage in `server/tests/fixtures/` for empty periods, duplicates, missing fields, partial failures, status boundaries, RAG cases, and milestones.
  - **Acceptance**: Every critical edge case from the specification has a deterministic fixture and assertion.
  - **Dependencies**: T042, T043, T045, T046, T049, T050, T051, T052
- [x] T085 [Plan:4.2] Add a live Jira smoke-test harness in `server/tests/live/` using a non-production project and environment-gated credentials.
  - **Title**: Add a live Jira smoke-test harness
  - **Description**: Add a live Jira smoke-test harness in `server/tests/live/` using a non-production project and environment-gated credentials.
  - **Acceptance**: The smoke test is optional, documented, and never runs by default or stores credentials.
  - **Dependencies**: T042, T043, T045, T046, T055, T056, T057, T058
- [x] T086 [Plan:4.2] Verify all required report sections, metadata, links, escaping, and missing-data labels in `server/tests/integration/report-output.test.ts`.
  - **Title**: Verify all required report sections, metadata, links, escaping, and missing-data labels
  - **Description**: Verify all required report sections, metadata, links, escaping, and missing-data labels in `server/tests/integration/report-output.test.ts`.
  - **Acceptance**: Report output matches the required section order and all source links and missing-data labels are correct.
  - **Dependencies**: T052, T055, T058

### 4.3 Security, Accessibility, and Performance

- [x] T087 [Plan:4.3] Add security assertions in `server/tests/security/` for credential leakage, authorization-header persistence, safe errors, and local-user output permissions.
  - **Title**: Add security assertions
  - **Description**: Add security assertions in `server/tests/security/` for credential leakage, authorization-header persistence, safe errors, and local-user output permissions.
  - **Acceptance**: No credentials or personal contact details appear in logs, responses, reports, database fixtures, or test artifacts.
  - **Dependencies**: T012, T019, T063
- [x] T088 [Plan:4.3] Add accessibility checks in `client/tests/accessibility/` for keyboard operation, semantic labels, focus, and status announcements.
  - **Title**: Add accessibility checks
  - **Description**: Add accessibility checks in `client/tests/accessibility/` for keyboard operation, semantic labels, focus, and status announcements.
  - **Acceptance**: Required screens pass automated checks and keyboard-only workflow tests.
  - **Dependencies**: T022, T023, T024, T026, T027, T028, T029, T030, T031
- [x] T089 [Plan:4.3] Add a 2,000-issue performance fixture and benchmark in `server/tests/performance/report-generation.test.ts`.
  - **Title**: Add a 2,000-issue performance fixture and benchmark
  - **Description**: Add a 2,000-issue performance fixture and benchmark in `server/tests/performance/report-generation.test.ts`.
  - **Acceptance**: Generation completes within 60 seconds, uses no more than 512 MB peak memory, uses no more than 25 Jira requests, and produces a report no larger than 10 MB.
  - **Dependencies**: T042, T055, T056, T057, T058
- [x] T090 [Plan:4.3] Verify configuration concurrency, scheduler locking, generation restart recovery, and cancellation under integration tests.
  - **Title**: Verify configuration concurrency, scheduler locking, generation restart recovery, and cancellation under integration tests
  - **Description**: Verify configuration concurrency, scheduler locking, generation restart recovery, and cancellation under integration tests.
  - **Acceptance**: Concurrent updates and runs produce deterministic outcomes with no duplicate generation or stale configuration.
  - **Dependencies**: T037, T057, T076

### 4.4 Release Readiness

- [x] T091 [Plan:4.4] Create requirement-to-task and requirement-to-test traceability in `spec/tasks.md` and `spec/checkpoints/`.
  - **Title**: Create requirement-to-task and requirement-to-test traceability
  - **Description**: Create requirement-to-task and requirement-to-test traceability in `spec/tasks.md` and `spec/checkpoints/`.
  - **Acceptance**: Every in-scope requirement maps to at least one implementation task and applicable test task, and no orphan task exists.
  - **Dependencies**: T036-T090
- [x] T092 [P] [Plan:4.4] Update `README.md` and setup documentation with Docker Compose, environment variables, Jira setup, scheduling, and troubleshooting.
  - **Title**: Update `README.md` and setup documentation with Docker Compose, environment variables, Jira setup, scheduling, and troubleshooting
  - **Description**: Update `README.md` and setup documentation with Docker Compose, environment variables, Jira setup, scheduling, and troubleshooting.
  - **Acceptance**: A new user can start the application and complete the primary workflow without undocumented steps.
  - **Dependencies**: None
- [x] T093 [P] [Plan:4.4] Add a final release checklist template in `spec/release-checklist.md`.
  - **Title**: Add a final release checklist
  - **Description**: Add a final release checklist in `spec/release-checklist.md`.
  - **Acceptance**: The checklist includes every in-scope requirement, success criterion, security check, and known limitation with evidence fields.
  - **Dependencies**: T091
- [x] T094 [Plan:4.4] Run final frontend, backend, migration, API, end-to-end, security, accessibility, and performance validation.
  - **Title**: Run final frontend, backend, migration, API, end-to-end, security, accessibility, and performance validation
  - **Description**: Run final frontend, backend, migration, API, end-to-end, security, accessibility, and performance validation.
  - **Acceptance**: All automated checks pass, all success criteria have evidence, and the application starts through Docker Compose.
  - **Dependencies**: T080, T081, T082, T083, T084, T085, T086, T087, T088, T089, T090, T091, T092, T093

**Checkpoint**: Prototype complete when all tasks pass and the application can generate, review, and export a Jira-backed report without automatic distribution.

## Dependencies and Execution Order

1. **Phase 1** has no dependencies and establishes the backend, database, API contracts, and lifecycle foundation.
2. **Phase 2** depends on the shared contracts and API envelope from Phase 1.
3. **Phase 3** depends on Phases 1 and 2 and must proceed feature-by-feature in the listed order.
4. **Phase 4** depends on completion of every Phase 3 feature.

### Cross-Feature Dependencies

- Configuration and Jira connectivity must complete before Jira normalization.
- Jira normalization must complete before metrics and report rendering.
- Metrics and rendering must complete before report generation lifecycle.
- Report generation must complete before review/export, history, and scheduling integration.
- Data-quality exceptions depend on normalization and report generation.
- Report history depends on report persistence.
- Scheduling depends on durable generation lifecycle and database locking.

## Parallel Opportunities

- T001-T004, T011-T013, T015-T016, T020-T021, and T022-T035 can run in parallel where file paths do not overlap.
- Frontend component scaffolding may proceed after shared API contracts are agreed.
- Test fixtures may be developed alongside Jira mapping.
- Documentation tasks T092-T093 may run in parallel with final validation.

## Requirement Mapping

| Requirement | Implementation task(s) | Test task(s) |
|---|---|
| REQ-001 | T019-T020, T036-T039 | T019, T020, T021, T036, T037, T038, T039, T040, T041 |
| REQ-002 | T020, T039, T042-T043 | T036, T037, T038, T039, T040, T041, T042, T043, T044, T045, T046, T047, T048 |
| REQ-003 | T019, T036-T040 | T019, T020, T021, T036, T037, T038, T039, T040, T041 |
| REQ-004 | T010-T012, T020, T039 | T010, T011, T012, T013, T014, T019, T020, T021, T036, T037, T038, T039, T040, T041 |
| REQ-005 | T049 | T049, T050, T051, T052, T053 |
| REQ-006 | T043-T046 | T042, T043, T044, T045, T046, T047, T048 |
| REQ-007 | T043-T046 | T042, T043, T044, T045, T046, T047, T048 |
| REQ-008 | T049-T052 | T049, T050, T051, T052, T053 |
| REQ-009 | T049-T052 | T049, T050, T051, T052, T053 |
| REQ-010 | T049-T052 | T049, T050, T051, T052, T053 |
| REQ-011 | T051-T052 | T049, T050, T051, T052, T053 |
| REQ-012 | T046, T051-T052 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-013 | T046, T051-T052 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-014 | T043-T046, T051-T052 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-015 | T049-T053 | T049, T050, T051, T052, T053 |
| REQ-016 | T050-T053 | T049, T050, T051, T052, T053 |
| REQ-017 | T050-T053 | T049, T050, T051, T052, T053 |
| REQ-018 | T043-T046, T052 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-019 | T012, T019-T021, T087 | T010, T011, T012, T013, T014, T019, T020, T021, T087, T088, T089, T090 |
| REQ-020 | T052 | T049, T050, T051, T052, T053 |
| REQ-021 | T052 | T049, T050, T051, T052, T053 |
| REQ-022 | T046, T052-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-023 | T045-T046 | T042, T043, T044, T045, T046, T047, T048 |
| REQ-024 | T039-T041 | T036, T037, T038, T039, T040, T041 |
| REQ-025 | T051-T053 | T049, T050, T051, T052, T053 |
| REQ-026 | T055-T058 | T054, T055, T056, T057, T058, T059, T060 |
| REQ-027 | T049-T052 | T049, T050, T051, T052, T053 |
| REQ-028 | T022-T031 | T022, T023, T024, T025, T026, T027, T028, T029, T030, T031 |
| REQ-029 | T076-T079 | T075, T076, T077, T078, T079 |
| REQ-030 | T062-T065 | T061, T062, T063, T064, T065 |
| REQ-031 | T055-T058 | T054, T055, T056, T057, T058, T059, T060 |
| REQ-032 | T062-T065 | T061, T062, T063, T064, T065 |
| REQ-033 | T042-T048 | T042, T043, T044, T045, T046, T047, T048 |
| REQ-034 | T046, T052, T067-T070 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053, T066, T067, T068, T069, T070 |
| REQ-035 | T056-T060, T067-T070 | T054, T055, T056, T057, T058, T059, T060, T066, T067, T068, T069, T070 |
| REQ-036 | T019, T036-T038 | T019, T020, T021, T036, T037, T038, T039, T040, T041 |
| REQ-037 | T005, T063, T087 | T005, T006, T007, T008, T009, T061, T062, T063, T064, T065, T087, T088, T089, T090 |
| REQ-038 | T012, T020, T042 | T010, T011, T012, T013, T014, T019, T020, T021, T042, T043, T044, T045, T046, T047, T048 |
| REQ-039 | T052 | T049, T050, T051, T052, T053 |
| REQ-040 | T036-T039 | T036, T037, T038, T039, T040, T041 |
| REQ-041 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-042 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-043 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-044 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-045 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-046 | T043-T053 | T042, T043, T044, T045, T046, T047, T048, T049, T050, T051, T052, T053 |
| REQ-047 | T049-T053 | T049, T050, T051, T052, T053 |
| REQ-048 | T051-T053, T081 | T049, T050, T051, T052, T053, T080, T081, T082 |
| REQ-049 | T019, T036-T040 | T019, T020, T021, T036, T037, T038, T039, T040, T041 |
| REQ-050 | T042-T048 | T042, T043, T044, T045, T046, T047, T048 |
| REQ-051-REQ-053 | No implementation | No implementation |

## Success-Criteria Mapping

| Success criterion | Tasks |
|---|---|
| SC-001 | T036-T041, T055-T064, T083 |
| SC-002 | T052, T086 |
| SC-003 | T046, T052, T086 |
| SC-004 | T045-T046, T051 |
| SC-005 | T055-T060, T083-T085 |
| SC-006 | T010-T012, T039, T056-T060, T067-T070 |
| SC-007 | T049-T053 |
| SC-008 | T061-T065, T083 |
| SC-009 | T041, T048, T053, T060, T065, T070, T074, T079, T083-T086 |
| SC-010 | T049-T053, T084 |
| SC-011 | T052, T055-T058, T086 |
| SC-012 | T021, T087 |
