# Specification Clarifications

## Review Summary

All reviewed gaps have been resolved in [specification.md](/C:/workspace/hello-genai/spec/specification.md) or explicitly marked out of scope for the prototype.

## Resolution Register

| ID | Finding | Disposition | Resolution |
|---|---|---|---|
| CL-001 | Runtime and architecture conflict | Resolved | Node.js 26.15.0 LTS, TypeScript 5, React 18.3, Vite 5, Express 4, and PostgreSQL 15 are authoritative. |
| CL-002 | Confluence scope undefined | Out of scope | Confluence integration is excluded; Jira is the only report source. |
| CL-003 | Application authentication and authorization missing | Out of scope | The prototype is trusted, single-user, and local-only; no application login or role model. |
| CL-004 | Credential setup and rotation unspecified | Resolved | Jira credentials use environment variables; UI entry and rotation are excluded. |
| CL-005 | Reporting-period boundaries unclear | Resolved | Use a half-open `[start midnight, end midnight)` interval in the configured time zone. |
| CL-006 | Upcoming-sprint selection ambiguous | Resolved | Select the earliest unfinished configured sprint for each configured board. |
| CL-007 | Carry-over definition unresolved | Resolved | Count issues incomplete at the close of an active sprint and still incomplete in the next configured sprint. |
| CL-008 | Velocity definition unresolved | Resolved | Velocity is the count of issues entering Done during the selected sprint. |
| CL-009 | RAG thresholds and precedence unspecified | Resolved | Define Red, Amber, and Green thresholds and evaluate Red, then Amber, then Green. |
| CL-010 | Milestone source and precedence unresolved | Resolved | Jira epics are the only milestone source; deduplicate by Jira issue key. |
| CL-011 | Jira field mappings unspecified | Resolved | Each mapping requires a custom-field ID and expected field type; validate both. |
| CL-012 | Jira source identity and deduplication unclear | Resolved | The prototype supports one Jira instance; deduplicate by issue key. |
| CL-013 | Confluence/Jira source precedence undefined | Out of scope | Confluence is excluded, so no cross-source precedence is needed. |
| CL-014 | Partial-failure behavior inconsistent | Resolved | Required Jira failures stop generation; optional enrichment failures produce a marked partial report. |
| CL-015 | `No data` and `Not set` semantics unclear | Resolved | Define complete, partial, unavailable, and no-data states explicitly. |
| CL-016 | Report review workflow unspecified | Resolved | States are Draft, Needs Correction, and Reviewed; export requires Reviewed. |
| CL-017 | Export behavior incomplete | Resolved | UTF-8 Markdown, deterministic filename, local-user permissions, and explicit overwrite confirmation. |
| CL-018 | Scheduling behavior underspecified | Resolved | Weekly local schedule, one run at a time, missed-run recording, and one automatic retry. |
| CL-019 | API contract details incomplete | Resolved | Define response/error envelopes, status codes, pagination, generation states, cancellation, and idempotency. |
| CL-020 | Database retention and lifecycle missing | Resolved | Retain until local deletion; automated archival and anonymization are out of scope. |
| CL-021 | Source snapshot reproducibility undefined | Resolved | Store immutable normalized Jira data sufficient to reproduce the report. |
| CL-022 | Accessibility and responsive behavior unspecified | Resolved | Require semantic labels, keyboard operation, visible focus, and status announcements; mobile layouts are out of scope. |
| CL-023 | Performance and scale targets absent | Resolved | Target 2,000 issues, 30-second source timeout, and one active generation; formal load testing is out of scope. |
| CL-024 | Configuration version behavior unclear | Resolved | Reports reference an immutable active configuration revision; changes do not alter existing reports. |
| CL-025 | Team identity and assignee inclusion undefined | Resolved | Configure five Jira identities; out-of-team assignees are excluded from workload but remain in other sections. |
| CL-026 | Confluence authentication missing | Out of scope | Confluence is excluded, so no Confluence authentication is required. |
| CL-027 | Local-language support contradictory | Resolved | English-only output is in scope; localization is out of scope. |

## Remaining Open Questions

None. The prototype specification is ready for planning after the constitution and source specification are synchronized.
