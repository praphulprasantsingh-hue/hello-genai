# Module 12 Completion Report

## Instruction File
- Filename: instructions/use-metrics.agent.md

# Use Jira Metrics

- Use [`tools/metrics.py`](../tools/metrics.py) when a user asks for Jira KPIs, sprint metrics, an executive summary, or a Markdown report covering completed, in-progress, blocked, carry-over, velocity, aging-risk, due-date-risk, or milestone health data.
- Run the tool from the repository root with the repository virtual-environment interpreter.
- Require `--period-start`, `--period-end`, `--previous-sprint`, and `--current-sprint`.
- Supply `--jql` and `--jira-base-url` as arguments, or set `JIRA_CUSTOM_JQL` and `JIRA_BASE_URL` in the environment.
- Supply `JIRA_EMAIL` and `JIRA_API_TOKEN` through environment variables; never place credentials in command-line arguments or report output.
- Use ISO 8601 timestamps with explicit UTC offsets for `--period-start` and `--period-end`; require the end to be later than the start.
- Use `--story-points-field` for the Jira story-point field, defaulting to `customfield_10016`.
- Use `--milestone-name-field`, `--milestone-target-date-field`, `--milestone-status-field`, and `--milestone-progress-field` to map milestone fields when their Jira names differ from the defaults.
- Use `--aging-days` and `--due-warning-days` to configure thresholds; the defaults are 2 and 3 days.
- Add `--output <path>` to write a Markdown report, or omit it to print the report to standard output.
- Example:
  ```powershell
  .\.venv\Scripts\python.exe tools\metrics.py `
    --jira-base-url "https://jira.example.com" `
    --jql "project = SAP ORDER BY updated DESC" `
    --period-start "2026-12-01T00:00:00+00:00" `
    --period-end "2026-12-08T00:00:00+00:00" `
    --previous-sprint "Sprint 1" `
    --current-sprint "Sprint 2" `
    --output "work/reports/generated/kpis.md"
  ```
- Present every KPI with its source period or sprint context.
- Preserve `Not enough data` when required Jira fields are unavailable; never substitute zero or infer missing values.
- Report the overall RAG status and summarize progress, risks, blockers, milestone health, and required decisions.
- If Jira authentication, connectivity, or JQL retrieval fails, report the tool error and do not fabricate metrics.

## Script File
- Filename: tools/metrics.py
- Language: Python

#!/usr/bin/env python3

import argparse
import os
import sys
from dataclasses import dataclass
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Sequence

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))

from jira_client import JiraError, JiraClient
from models import Issue


NOT_ENOUGH_DATA = "Not enough data"


@dataclass(frozen=True)
class Metric:
    value: int | float | None
    source: str
    available: bool = True

    def render(self) -> str:
        if not self.available:
            return NOT_ENOUGH_DATA
        if isinstance(self.value, float):
            return f"{self.value:g}"
        return str(self.value)


@dataclass(frozen=True)
class MetricsResult:
    completed: Metric
    in_progress: Metric
    blocked: Metric
    carry_over: Metric
    velocity: Metric
    aging_risk: Metric
    due_date_risk: Metric
    rag: str
    milestone_health: str
    required_decisions: str


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Calculate Jira KPIs and an executive summary."
    )
    parser.add_argument("--jira-base-url", default=os.getenv("JIRA_BASE_URL"))
    parser.add_argument("--jql", default=os.getenv("JIRA_CUSTOM_JQL"))
    parser.add_argument("--period-start", required=True)
    parser.add_argument("--period-end", required=True)
    parser.add_argument("--previous-sprint", required=True)
    parser.add_argument("--current-sprint", required=True)
    parser.add_argument(
        "--story-points-field",
        default=os.getenv("JIRA_STORY_POINTS_FIELD", "customfield_10016"),
    )
    parser.add_argument(
        "--milestone-name-field",
        default=os.getenv("JIRA_MILESTONE_NAME_FIELD", "customfield_milestone_name"),
    )
    parser.add_argument(
        "--milestone-target-date-field",
        default=os.getenv(
            "JIRA_MILESTONE_TARGET_DATE_FIELD",
            "customfield_milestone_date",
        ),
    )
    parser.add_argument(
        "--milestone-status-field",
        default=os.getenv(
            "JIRA_MILESTONE_STATUS_FIELD",
            "customfield_milestone_status",
        ),
    )
    parser.add_argument(
        "--milestone-progress-field",
        default=os.getenv(
            "JIRA_MILESTONE_PROGRESS_FIELD",
            "customfield_milestone_progress",
        ),
    )
    parser.add_argument("--aging-days", type=non_negative_int, default=2)
    parser.add_argument("--due-warning-days", type=non_negative_int, default=3)
    parser.add_argument("--output", type=Path)
    return parser


def non_negative_int(value: str) -> int:
    try:
        parsed = int(value)
    except ValueError as exc:
        raise argparse.ArgumentTypeError(f"{value!r} is not an integer") from exc
    if parsed < 0:
        raise argparse.ArgumentTypeError("value must be non-negative")
    return parsed


def parse_timestamp(value: str, option_name: str) -> datetime:
    try:
        timestamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError as exc:
        raise ValueError(f"{option_name} must be an ISO 8601 timestamp") from exc
    if timestamp.tzinfo is None or timestamp.utcoffset() is None:
        raise ValueError(f"{option_name} must include a UTC offset")
    return timestamp


def parse_issue_timestamp(value: str) -> datetime | None:
    if value == "Not set":
        return None
    try:
        timestamp = datetime.fromisoformat(value.replace("Z", "+00:00"))
    except ValueError:
        return None
    if timestamp.tzinfo is None:
        timestamp = timestamp.replace(tzinfo=timezone.utc)
    return timestamp


def calculate_metrics(
    issues: Sequence[Issue],
    period_start: datetime,
    period_end: datetime,
    previous_sprint: str,
    current_sprint: str,
    aging_days: int,
    due_warning_days: int,
) -> MetricsResult:
    completed_issues: list[Issue] = []
    completed_available = True
    for issue in issues:
        if issue.status_category.lower() != "done":
            continue
        resolved = parse_issue_timestamp(issue.resolved)
        if resolved is None:
            completed_available = False
            continue
        if period_start <= resolved <= period_end:
            completed_issues.append(issue)

    status_known = all(issue.status_category != "Not set" for issue in issues)
    in_progress = [
        issue
        for issue in issues
        if issue.status_category.lower() == "in progress"
    ]

    blocked_known = all(issue.blocked is not None for issue in issues)
    blocked = [issue for issue in issues if issue.blocked is True]

    carry_over_available = all(issue.sprint != "Not set" for issue in issues)
    carry_over_issues: list[Issue] = []
    for issue in issues:
        if issue.sprint != previous_sprint:
            continue
        if issue.status_category.lower() == "done":
            resolved = parse_issue_timestamp(issue.resolved)
            if resolved is None:
                carry_over_available = False
                continue
            if resolved <= period_start:
                continue
        carry_over_issues.append(issue)

    velocity_available = (
        completed_available
        and all(issue.story_points is not None for issue in completed_issues)
    )
    velocity = (
        sum(issue.story_points or 0 for issue in completed_issues)
        if velocity_available
        else None
    )

    aging_available = status_known
    aging_risk: list[Issue] = []
    for issue in issues:
        if issue.status_category.lower() == "done":
            continue
        created = parse_issue_timestamp(issue.created)
        if created is None:
            aging_available = False
            continue
        age = (period_end.date() - created.date()).days
        if age >= aging_days:
            aging_risk.append(issue)

    due_date_available = status_known
    due_date_risk: list[Issue] = []
    warning_end = period_end + timedelta(days=due_warning_days)
    for issue in issues:
        if issue.status_category.lower() == "done":
            continue
        due_date = parse_issue_timestamp(issue.due_date)
        if due_date is None:
            due_date_available = False
            continue
        if due_date <= warning_end:
            due_date_risk.append(issue)

    metrics_available = (
        completed_available
        and status_known
        and blocked_known
        and carry_over_available
        and velocity_available
        and aging_available
        and due_date_available
    )
    if not metrics_available:
        rag = NOT_ENOUGH_DATA
    elif blocked or aging_risk:
        rag = "Red"
    elif due_date_risk:
        rag = "Amber"
    else:
        rag = "Green"

    milestone_health = summarize_milestones(issues)
    if rag == "Red":
        required_decisions = "Resolve blockers and aging risks."
    elif rag == "Amber":
        required_decisions = "Review due-date risks and assign mitigation owners."
    elif rag == "Green":
        required_decisions = "No immediate decisions required."
    else:
        required_decisions = "Complete missing Jira fields before relying on the KPIs."

    period_source = (
        f"{period_start.isoformat()} to {period_end.isoformat()}; "
        f"current sprint {current_sprint}"
    )
    return MetricsResult(
        completed=Metric(
            len(completed_issues),
            period_source,
            completed_available,
        ),
        in_progress=Metric(
            len(in_progress),
            f"As of {period_end.isoformat()}",
            status_known,
        ),
        blocked=Metric(
            len(blocked),
            f"As of {period_end.isoformat()}",
            blocked_known,
        ),
        carry_over=Metric(
            len(carry_over_issues),
            f"Previous sprint {previous_sprint}; incomplete at {period_start.isoformat()}",
            carry_over_available,
        ),
        velocity=Metric(
            velocity,
            f"{period_source}; completed story points",
            velocity_available,
        ),
        aging_risk=Metric(
            len(aging_risk),
            f"As of {period_end.isoformat()}; age >= {aging_days} days",
            aging_available,
        ),
        due_date_risk=Metric(
            len(due_date_risk),
            f"As of {period_end.isoformat()}; due within {due_warning_days} days",
            due_date_available,
        ),
        rag=rag,
        milestone_health=milestone_health,
        required_decisions=required_decisions,
    )


def summarize_milestones(issues: Sequence[Issue]) -> str:
    milestones = [
        issue
        for issue in issues
        if issue.milestone_name != "Not set"
    ]
    if not milestones:
        return NOT_ENOUGH_DATA
    incomplete = [
        issue
        for issue in milestones
        if issue.milestone_target_date == "Not set"
        or issue.milestone_status == "Not set"
        or issue.milestone_progress is None
    ]
    if incomplete:
        return NOT_ENOUGH_DATA

    descriptions = [
        (
            f"{issue.milestone_name}: {issue.milestone_status}, "
            f"{issue.milestone_progress:g}% complete, due "
            f"{issue.milestone_target_date}"
        )
        for issue in milestones
    ]
    return "; ".join(descriptions)


def render_markdown(result: MetricsResult) -> str:
    lines = [
        "# Jira KPI Report",
        "",
        "## Executive Summary",
        "",
        f"- **Progress:** {result.completed.render()} completed; "
        f"velocity is {result.velocity.render()} story points.",
        f"- **Risks:** {result.aging_risk.render()} aging risks and "
        f"{result.due_date_risk.render()} due-date risks.",
        f"- **Blockers:** {result.blocked.render()}.",
        f"- **Milestone health:** {result.milestone_health}.",
        f"- **Required decisions:** {result.required_decisions}",
        f"- **Overall RAG:** {result.rag}",
        "",
        "## KPI Summary",
        "",
        "| KPI | Value | Source period or sprint |",
        "|---|---:|---|",
    ]
    for label, metric in (
        ("Completed items", result.completed),
        ("In-progress items", result.in_progress),
        ("Blocked items", result.blocked),
        ("Carry-over items", result.carry_over),
        ("Velocity", result.velocity),
        ("Aging risks", result.aging_risk),
        ("Due-date risks", result.due_date_risk),
    ):
        lines.append(f"| {label} | {metric.render()} | {metric.source} |")
    return "\n".join(lines) + "\n"


def main() -> int:
    parser = build_argument_parser()
    args = parser.parse_args()
    username = os.getenv("JIRA_EMAIL")
    api_token = os.getenv("JIRA_API_TOKEN")

    missing = [
        name
        for name, value in (
            ("--jira-base-url", args.jira_base_url),
            ("--jql", args.jql),
            ("JIRA_EMAIL", username),
            ("JIRA_API_TOKEN", api_token),
        )
        if not value
    ]
    if missing:
        parser.error("missing required configuration: " + ", ".join(missing))

    try:
        period_start = parse_timestamp(args.period_start, "--period-start")
        period_end = parse_timestamp(args.period_end, "--period-end")
    except ValueError as exc:
        parser.error(str(exc))
    if period_end <= period_start:
        parser.error("--period-end must be later than --period-start")

    fields = [
        "summary",
        "assignee",
        "issuetype",
        "priority",
        "status",
        "duedate",
        "created",
        "resolutiondate",
        "labels",
        "sprint",
        "flagged",
        args.story_points_field,
        args.milestone_name_field,
        args.milestone_target_date_field,
        args.milestone_status_field,
        args.milestone_progress_field,
    ]
    client = JiraClient(
        args.jira_base_url,
        username,
        api_token,
        story_points_field=args.story_points_field,
        milestone_name_field=args.milestone_name_field,
        milestone_target_date_field=args.milestone_target_date_field,
        milestone_status_field=args.milestone_status_field,
        milestone_progress_field=args.milestone_progress_field,
    )
    try:
        issues = client.fetch_issues(args.jql, fields)
    except JiraError as exc:
        print(f"Jira error: {exc}")
        return 1

    result = calculate_metrics(
        issues,
        period_start,
        period_end,
        args.previous_sprint,
        args.current_sprint,
        args.aging_days,
        args.due_warning_days,
    )
    output = render_markdown(result)
    if args.output:
        args.output.write_text(output, encoding="utf-8")
        print(f"Created {args.output}")
    else:
        print(output, end="")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

## Script Execution Output
usage: metrics.py [-h] [--jira-base-url JIRA_BASE_URL] [--jql JQL]
                  --period-start PERIOD_START --period-end PERIOD_END
                  --previous-sprint PREVIOUS_SPRINT
                  --current-sprint CURRENT_SPRINT
                  [--story-points-field STORY_POINTS_FIELD]
                  [--milestone-name-field MILESTONE_NAME_FIELD]
                  [--milestone-target-date-field MILESTONE_TARGET_DATE_FIELD]
                  [--milestone-status-field MILESTONE_STATUS_FIELD]
                  [--milestone-progress-field MILESTONE_PROGRESS_FIELD]
                  [--aging-days AGING_DAYS]
                  [--due-warning-days DUE_WARNING_DAYS] [--output OUTPUT]

Calculate Jira KPIs and an executive summary.

options:
  -h, --help            show this help message and exit
  --jira-base-url JIRA_BASE_URL
  --jql JQL
  --period-start PERIOD_START
  --period-end PERIOD_END
  --previous-sprint PREVIOUS_SPRINT
  --current-sprint CURRENT_SPRINT
  --story-points-field STORY_POINTS_FIELD
  --milestone-name-field MILESTONE_NAME_FIELD
  --milestone-target-date-field MILESTONE_TARGET_DATE_FIELD
  --milestone-status-field MILESTONE_STATUS_FIELD
  --milestone-progress-field MILESTONE_PROGRESS_FIELD
  --aging-days AGING_DAYS
  --due-warning-days DUE_WARNING_DAYS
  --output OUTPUT
