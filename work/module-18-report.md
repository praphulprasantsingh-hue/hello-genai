# Module 18 Completion Report

## Target Application
- URL: http://127.0.0.1:5173/

## QA Findings
| # | Category | Finding | Severity | MCP Tool Used |
|---|----------|---------|----------|---------------|
| 1 | Configuration validation | The project key textbox showed `EPMCDMETST`, but clicking **Validate configuration** displayed “Too small: expected array to have >=1 items.” The validation request returned HTTP 200 with this validation error. | Medium | `fill`, `click`, `take_snapshot`, `list_network_requests` |
| 2 | Report output permissions | The latest generation API snapshot showed `Failed` at 65% with error code `EACCES`. The backend runs as `uid=1000(node)` while `/app` is root-owned and not writable by `node`. | High | `navigate_page`, `take_snapshot` |
| 3 | Visual stability | The configuration page trace measured LCP 381 ms and CLS 0.05; CrUX field data was unavailable. | Low | `performance_start_trace` |

## MCP Tools Used
- `navigate_page`
- `take_snapshot`
- `click`
- `fill`
- `list_console_messages`
- `list_network_requests`
- `performance_start_trace`
