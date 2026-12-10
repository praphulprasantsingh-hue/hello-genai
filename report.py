from collections import Counter
from datetime import datetime

from models import Issue, ReportData


def escape_markdown(value: object) -> str:
    text = "" if value is None else str(value)
    if not text:
        return "Not set"
    return text.replace("|", "\\|").replace("\n", " ").replace("\r", " ")


def issue_link(issue: Issue, jira_base_url: str) -> str:
    if issue.key == "Not set":
        return "Not set"
    return f"[{escape_markdown(issue.key)}]({jira_base_url.rstrip('/')}/browse/{issue.key})"


def deduplicate(issues: list[Issue]) -> list[Issue]:
    unique: dict[str, Issue] = {}
    for issue in issues:
        unique.setdefault(issue.key, issue)
    return list(unique.values())


def is_in_progress(issue: Issue) -> bool:
    category = issue.status_category.lower()
    return category in ("in progress", "indeterminate")


def format_age(issue: Issue, as_of: datetime) -> str:
    start = issue.created
    if start == "Not set":
        return "Not set"
    try:
        created = datetime.fromisoformat(start.replace("Z", "+00:00"))
        age = max(0, (as_of.date() - created.date()).days)
        return f"{age} days"
    except (TypeError, ValueError):
        return "Not set"


def render_report(data: ReportData, jira_base_url: str) -> str:
    issues = deduplicate(data.issues)
    completed = [issue for issue in issues if issue.status_category.lower() == "done" and issue.resolved != "Not set"]
    in_progress = [issue for issue in issues if is_in_progress(issue)]
    blocked = [issue for issue in issues if issue.blocked is True]

    period_start = data.period_start.strftime("%Y-%m-%d")
    period_end = data.period_end.strftime("%Y-%m-%d")
    generated = data.generated_at.strftime("%Y-%m-%d %H:%M")

    rag = "Not enough data" if data.data_status != "Complete" else "Green"
    if blocked:
        rag = "Amber"

    lines = [
        "# Weekly Status Report",
        "",
        "> **Draft for review.** Confirm all figures, dates, links, and RAG status before sharing.",
        "",
        "## Report Details",
        "",
        "| Field | Value |",
        "|---|---|",
        f"| Reporting period | {period_start} to {period_end} ({escape_markdown(data.time_zone)}) |",
        f"| Generated | {generated} {escape_markdown(data.time_zone)} |",
        f"| Team | {escape_markdown(data.team)} |",
        f"| Jira scope | {escape_markdown(data.jira_scope)} |",
        f"| Data status | {escape_markdown(data.data_status)} |",
        "",
        "## Executive Summary",
        "",
        f"**Overall health: {rag}**",
        "",
        "Data summary is available; review the sections below before distribution.",
        "",
        "## RAG and KPI Summary",
        "",
        "| KPI | Value | Period / context |",
        "|---|---:|---|",
        f"| Completed items | {len(completed)} | {period_start} to {period_end} |",
        f"| In-progress items | {len(in_progress)} | As of {generated} |",
        f"| Blocked items | {len(blocked)} | As of {generated} |",
        "| Carry-over | Not set | Sprint carry-over definition not configured |",
        "| Velocity | Not set | Sprint / period and measurement method not configured |",
        "| Aging risks | Not set | Aging threshold not configured |",
        "",
        "## Completed This Week",
        "",
        "| Issue | Summary | Assignee | Type / priority | SAP workstream / phase | Transport / environment | Completed |",
        "|---|---|---|---|---|---|---|",
    ]
    if completed:
        for issue in sorted(completed, key=lambda item: (item.resolved, item.key)):
            lines.append(
                f"| {issue_link(issue, jira_base_url)} | {escape_markdown(issue.summary)} | "
                f"{escape_markdown(issue.assignee)} | {escape_markdown(issue.issue_type)} / "
                f"{escape_markdown(issue.priority)} | {escape_markdown(issue.sap_workstream)} / "
                f"{escape_markdown(issue.sap_phase)} | {escape_markdown(issue.transport_id)} / "
                f"{escape_markdown(issue.environment)} | {escape_markdown(issue.resolved[:10] if issue.resolved != 'Not set' else issue.resolved)} |"
            )
    else:
        lines.append("| _No issues entered Done status during this reporting period._ |  |  |  |  |  |  |")

    lines.extend([
        "",
        "## Work in Progress",
        "",
        "| Issue | Summary | Assignee | Priority | Due date | Age | SAP workstream / phase | Blocked? |",
        "|---|---|---|---|---|---:|---|---|",
    ])
    if in_progress:
        for issue in sorted(in_progress, key=lambda item: (item.due_date, item.priority, item.key)):
            lines.append(
                f"| {issue_link(issue, jira_base_url)} | {escape_markdown(issue.summary)} | "
                f"{escape_markdown(issue.assignee)} | {escape_markdown(issue.priority)} | "
                f"{escape_markdown(issue.due_date)} | {escape_markdown(format_age(issue, data.generated_at))} | "
                f"{escape_markdown(issue.sap_workstream)} / {escape_markdown(issue.sap_phase)} | "
                f"{'Yes' if issue.blocked else 'No' if issue.blocked is False else 'Not set'} |"
            )
    else:
        lines.append("| _No issues are currently in the In Progress status category._ |  |  |  |  |  |  |  |")

    lines.extend([
        "",
        "## Planned Next Week",
        "",
        "Include work due in the next seven calendar days and work assigned to the upcoming sprint. List each issue once.",
        "",
        "| Issue | Summary | Assignee | Sprint | Due date | SAP workstream / phase |",
        "|---|---|---|---|---|---|",
        "| _No confirmed planned work is available._ |  |  |  |  |  |",
        "",
        "## Risks and Issues",
        "",
        "| Issue | Risk / issue | Priority | Owner | Due date | Age | Impact / mitigation |",
        "|---|---|---|---|---|---:|---|",
        "| _No qualifying risks or issues were returned._ |  |  |  |  |  |  |",
        "",
        "## Blockers and Dependencies",
        "",
        "| Issue | Blocker / dependency | Priority | Owner | Age | Help needed / next action |",
        "|---|---|---|---|---:|---|",
    ])
    if blocked:
        for issue in sorted(blocked, key=lambda item: item.key):
            lines.append(
                f"| {issue_link(issue, jira_base_url)} | {escape_markdown(issue.summary)} | "
                f"{escape_markdown(issue.priority)} | {escape_markdown(issue.assignee)} | "
                f"{escape_markdown(format_age(issue, data.generated_at))} | Follow-up needed |"
            )
    else:
        lines.append("| _No blockers were identified by the configured data._ |  |  |  |  |  |")

    lines.extend([
        "",
        "## Milestones",
        "",
        "| Milestone | Target date | Status / progress | RAG | Jira link | Notes |",
        "|---|---|---|---|---|---|",
        "| Not set | Not set | Not set | Not set | Not set | Milestone sources are not configured. |",
        "",
        "## Team Workload",
        "",
        "| Assignee | Open issues | In-progress issues | Blocked issues |",
        "|---|---:|---:|---:|",
    ])
    workload = Counter(issue.assignee for issue in issues if issue.assignee)
    if workload:
        for assignee, open_count in sorted(workload.items(), key=lambda item: item[0].lower()):
            in_progress_count = sum(
                1 for issue in issues
                if issue.assignee == assignee and is_in_progress(issue)
            )
            blocked_count = sum(
                1 for issue in issues
                if issue.assignee == assignee and issue.blocked is True
            )
            lines.append(
                f"| {escape_markdown(assignee)} | {open_count} | {in_progress_count} | {blocked_count} |"
            )
    else:
        lines.append("| Unassigned | 0 | 0 | 0 |")

    lines.extend([
        "",
        "_Counts only; do not infer capacity, availability, or individual performance._",
        "",
        "## Data Quality / Exceptions",
        "",
        "- **Missing or unavailable data:** Report fields not supported by retrieved Jira data are shown as Not set.",
        "- **Partial Jira retrieval / API warnings:** None.",
        "- **Assumptions or filters applied:** Jira status categories, issue keys, and assignee display names are used.",
        "- **Follow-up needed before distribution:** Confirm thresholds, custom field mappings, and milestone configuration.",
        "",
    ])
    return "\n".join(lines)
