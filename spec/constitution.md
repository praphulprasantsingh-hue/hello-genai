# Project Constitution

## Project

- **Name:** Jira/Confluence Weekly Status Report Generator
- **Purpose:** Generate stakeholder-ready weekly status reports from Jira and Confluence data for a five-person SAP Brownfield implementation team.
- **Target users:** Scrum Masters, product owners, steering committees, SAP workstream leads, and other stakeholders who review weekly delivery health.

The application must produce deterministic, traceable reports from Jira data, preserve missing-data visibility, and never publish or distribute reports automatically.

## Technology Stack

- Frontend: React 18.3 with Vite 5
- Backend: Node.js 26.15.0 LTS with Express 4
- Database: PostgreSQL 15
- Containerization: Docker and Docker Compose
- API integration: Jira REST API v3 and Confluence REST API v2
- Language: TypeScript 5
- Configuration: environment variables for secrets and local configuration files for non-sensitive settings
- Output: Markdown reports for human review

## Folder Structure

- `client/`: React frontend application
  - `src/components/`: reusable UI components
  - `src/pages/`: route-level views
  - `src/hooks/`: reusable React hooks
  - `src/api/`: API client functions
  - `src/types/`: frontend-specific types
- `server/`: Express backend application
  - `src/config/`: environment and application configuration
  - `src/routes/`: HTTP route definitions
  - `src/services/`: application and business logic
  - `src/jira/`: Jira API integration and mapping
  - `src/confluence/`: Confluence API integration and mapping
  - `src/models/`: persistence and domain models
  - `src/renderers/`: report rendering
  - `src/middleware/`: Express middleware
  - `src/scheduler/`: scheduled report jobs
  - `src/utils/`: focused shared utilities
  - `tests/`: backend tests organized by integration, service, and route
- `shared/`: types and contracts shared by the frontend and backend
- `spec/`: specifications, plans, tasks, and project constitution
- `work/`: generated reports and local work products
- `docker-compose.yml`: local frontend, backend, and PostgreSQL services
- `.env.example`: documented environment variable names without secrets

Keep modules focused on one responsibility. Place tests beside the code they verify when practical, otherwise organize them under the corresponding `tests/` area.

## Coding Standards

- Use TypeScript for all frontend and backend source files.
- Use `camelCase` for variables, parameters, functions, methods, and object properties.
- Use `PascalCase` for React components, classes, interfaces, type aliases, and enums.
- Use `UPPER_SNAKE_CASE` for environment variables and immutable constants.
- Use lowercase kebab-case for file names, except React component files, which use `PascalCase`.
- Use descriptive names that express intent; avoid abbreviations except established domain terms such as Jira, API, URL, and JQL.
- Use named exports for reusable modules; use a default export only for a React page or component.
- Keep functions small and single-purpose; isolate external API calls from business and rendering logic.
- Use explicit types at module boundaries and avoid `any`.
- Use `async`/`await` for asynchronous operations and propagate errors to the established error handler.
- Validate external input at API and configuration boundaries.
- Keep formatting consistent with the repository formatter and lint rules.
- Do not add comments that restate self-explanatory code; document non-obvious domain rules and integration constraints.
- Keep secrets, generated output, dependencies, and local database data out of source control using ignore rules and local storage.

## Architecture Principles

- Keep frontend, backend, shared types, and database concerns separated.
- Use a clear API boundary between the React client and Express server.
- Keep Jira and Confluence integration logic isolated from report rendering and business rules.
- Normalize external API responses before applying metrics, RAG rules, or report formatting.
- Treat the specification as the source of truth for behavior and acceptance criteria.
- Prefer small, focused modules with explicit dependencies and testable boundaries.

## Data and Reporting Principles

- Use Jira status categories rather than hard-coded status names to classify work.
- Deduplicate issues by Jira issue key across projects, boards, and API responses.
- Use Jira assignee display names for attribution without exposing account IDs, email addresses, or credentials.
- Render unknown or missing values as `Not set`; render missing assignees as `Unassigned`.
- Never infer missing SAP fields, completion states, estimates, or dates.
- Never present unavailable metrics as zero.
- Include a direct Jira or Confluence link whenever a source record is available.
- Mark partial or failed data retrieval visibly in the report.
- Keep report generation deterministic for the same inputs and configuration.
- Preserve the required report sections and their order.

## Security and Privacy

- Store credentials outside source control using environment variables or a local secrets mechanism.
- Never log authorization headers, tokens, passwords, or credentials.
- Never include credentials or personal contact details in reports or diagnostics.
- Minimize personal data to Jira assignee names and issue counts.
- Restrict generated report permissions according to local organizational policy.
- Validate configuration at startup and return actionable, non-sensitive errors.
- Avoid exposing internal-only security details through reports or APIs.

## API and Error Handling

- Validate configuration before processing starts.
- Distinguish authentication, connectivity, invalid URL, invalid JQL, rate-limit, partial-response, and missing-field failures.
- Stop report generation for failed required data retrieval or clearly mark affected sections as unavailable.
- Return stable, useful error responses without leaking secrets or internal details.
- Validate custom JQL through Jira before generating a report.
- Apply request timeouts and retry only where safe and explicitly configured.

## User Experience

- Provide a manual report-generation workflow.
- Generate a Markdown draft for human review before distribution.
- Display report metadata, warnings, and partial-data status clearly.
- Support copying or exporting reviewed Markdown without automatic publishing.
- Keep the React interface focused on configuration visibility, report generation, preview, and review.
- Do not infer capacity, availability, or stakeholder conclusions from insufficient data.

## Database Principles

- Use PostgreSQL 15 as the persistent application database.
- Store application configuration metadata and generated report records without credentials.
- Use migrations for every schema change.
- Keep database access behind repository or data-access modules.
- Preserve report provenance, generation time, source period, and configuration version.
- Do not store Jira or Confluence tokens in database tables.

## Testing and Quality

- Add tests for Jira authentication, JQL validation, empty reporting periods, duplicate issue keys, missing fields, partial failures, status-category boundaries, RAG thresholds, and Markdown rendering.
- Test report generation with mocked Jira and Confluence responses before live integration.
- Verify that credentials never appear in logs, responses, reports, or test fixtures.
- Validate configuration and required environment variables in automated tests.
- Run frontend, backend, and database validation before considering a change complete.
- Keep tests deterministic and independent of live Jira or Confluence data.

## Delivery and Operations

- Run PostgreSQL through Docker Compose for local development.
- Provide one-command local startup for the frontend, backend, and database.
- Keep development and production configuration separate.
- Support manual execution and a weekly local scheduler.
- Document required environment variables without including secret values.
- Do not automatically email, publish, or distribute reports in the initial release.

## Governance

- Any change to requirements, architecture, or user-visible behavior must remain traceable to the project specification.
- Ambiguous requirements must be clarified before implementation.
- Plans and tasks must map back to explicit specification requirements.
- Implementation must not add undocumented behavior or silently replace missing data with assumptions.
- Security, privacy, data-quality, and review-workflow requirements take precedence over convenience.
