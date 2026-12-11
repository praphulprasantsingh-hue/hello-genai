# Jira Weekly Status Report Generator

A local React and Express application that reads Jira issues and creates Markdown report drafts for human review. It never changes Jira records and does not email or publish reports.

## Requirements

- Docker Desktop with Compose
- Jira REST API access for a non-production or read-only service account
- A Jira API token kept in your local environment file

## Start with Docker Compose

1. Copy `.env.example` to `.env`.
2. Set `JIRA_BASE_URL`, `JIRA_EMAIL`, and `JIRA_API_TOKEN`. Keep `.env` out of source control. `ALLOW_UNCONFIGURED_JIRA=true` lets the local app start before Jira is configured; Jira actions remain unavailable until credentials are set.
3. Start PostgreSQL, the API, and the React app:

   ```powershell
   docker compose up --build -d
   ```

4. Wait for all three services to report healthy, then open [http://localhost:5173](http://localhost:5173). The backend API is available at [http://localhost:3000/api/health](http://localhost:3000/api/health).

The database uses a named volume and keeps data across container recreations. Stop services with `docker compose down`; add `-v` only when you intend to remove the local database.

## Configure Jira

In **Configuration**, enter the Jira site URL, project keys, optional board IDs and JQL, team name, time zone, and local output directory. Jira credentials belong only in `.env`; they are not stored in configuration revisions. Use **Validate configuration** to check credentials, project and board access, field mappings, and JQL. Save the configuration after validation.

Use field IDs such as `customfield_10016` for SAP workstream, phase, transport/request, and environment mappings. Jira values remain `Not set` when unavailable. The prototype reads Jira issues, epics, and configured boards/sprints; it does not retrieve Confluence content.

## Generate and review a draft

1. Choose **Generate report** and optionally supply an inclusive start date and exclusive end date. Leaving them blank selects the previous seven local calendar days in the configured time zone.
2. Wait for the generation status to finish, then open **Review draft**.
3. Review the Markdown sections and data-quality notes. Add a reviewer label or notes, then mark the draft **Reviewed** or **Needs correction**.
4. Copy the Markdown or export the reviewed draft. Export writes a UTF-8 `.md` file into the configured local directory. A repeated filename requires overwrite confirmation.

The dashboard and report history show recent drafts. **Data quality** lists missing fields and optional Jira sprint-enrichment failures. Configure the weekly local schedule from the Configuration screen if you want automatic draft creation; it does not send or publish anything.

## Environment variables

| Variable | Purpose | Default |
|---|---|---|
| `JIRA_BASE_URL` | Jira site URL, without credentials or query parameters | unset |
| `JIRA_EMAIL` | Jira account identifier for API authentication | unset |
| `JIRA_API_TOKEN` | Jira API token | unset |
| `ALLOW_UNCONFIGURED_JIRA` | Allow local startup before Jira values are supplied | `true` |
| `DATABASE_URL` | PostgreSQL connection URL | Compose supplies the service URL |
| `POSTGRES_DB` / `POSTGRES_USER` / `POSTGRES_PASSWORD` | Local PostgreSQL initialization | local development values |
| `REPORT_TIME_ZONE` | Default IANA time zone | `UTC` |
| `REPORT_OUTPUT_DIR` | Default local Markdown output directory | `work/reports/generated` |
| `JIRA_REQUEST_TIMEOUT_MS` | Jira request timeout | `30000` |

Change the sample PostgreSQL password before exposing the database beyond localhost. Compose binds PostgreSQL, API, and frontend ports to loopback.

## Local development

Install package dependencies and start services:

```powershell
npm ci --prefix shared
npm ci --prefix server
npm ci --prefix client
npm run build --prefix shared
npm run dev --prefix client
npm start --prefix server
```

PostgreSQL must be available at the configured `DATABASE_URL`; run migrations using `npm run migrate --prefix server`. The client dev server proxies `/api` to `http://127.0.0.1:3000` by default.

## Checks

```powershell
npm run build --prefix shared
npm run build --prefix server
npm test --prefix server
npm run typecheck --prefix client
npm test --prefix client
```

PostgreSQL integration and clean-schema migration tests run when `TEST_DATABASE_URL` points to a disposable test database. The live Jira smoke test is skipped unless `JIRA_SMOKE_NON_PRODUCTION=true`, Jira credentials, and `JIRA_SMOKE_PROJECT_KEY` are set. Use only a non-production Jira project for that opt-in check.

## Troubleshooting

- **API container is unhealthy:** check `docker compose logs backend db`; verify the database URL and PostgreSQL credentials agree.
- **Jira validation fails:** confirm the base URL and token, project/board access, custom-field IDs, and JQL in the Jira UI. API errors are intentionally summarized without returning credentials or raw Jira response bodies.
- **No reports appear:** configuration must be saved before manual or scheduled generation. Inspect the generation status and Data Quality screen.
- **Port is busy:** change the host-side mappings in `docker-compose.yml` while keeping the services bound to `127.0.0.1`.
- **Output file already exists:** export asks for overwrite confirmation; generated report names are deterministic by period.

See [`spec/checklist.md`](spec/checklist.md) for requirement-level implementation evidence and [`spec/release-checklist.md`](spec/release-checklist.md) for acceptance evidence fields.
