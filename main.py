import argparse
import os
from datetime import datetime, timedelta, timezone
from pathlib import Path
from zoneinfo import ZoneInfo

from jira_client import JiraError, JiraClient
from models import ReportData
from report import render_report


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(description="Generate a weekly Jira status report")
    parser.add_argument("--output-dir", default=os.getenv("REPORT_OUTPUT_DIR", "work/reports/generated"))
    parser.add_argument("--team", default=os.getenv("JIRA_TEAM_NAME", "Not set"))
    parser.add_argument("--project", default=os.getenv("JIRA_PROJECT_KEYS", ""))
    parser.add_argument("--jql", default=os.getenv("JIRA_CUSTOM_JQL", ""))
    parser.add_argument("--time-zone", default=os.getenv("REPORT_TIME_ZONE", "UTC"))
    return parser


def main() -> int:
    args = build_argument_parser().parse_args()
    base_url = os.getenv("JIRA_BASE_URL")
    username = os.getenv("JIRA_EMAIL")
    api_token = os.getenv("JIRA_API_TOKEN")

    missing = [
        name for name, value in (
            ("JIRA_BASE_URL", base_url),
            ("JIRA_EMAIL", api_token and username),
            ("JIRA_API_TOKEN", api_token),
            ("JIRA_PROJECT_KEYS", args.project),
        )
        if not value
    ]
    if missing:
        print("Configuration error: missing " + ", ".join(missing))
        return 2

    try:
        time_zone = ZoneInfo(args.time_zone)
    except Exception:
        print(f"Configuration error: unknown time zone {args.time_zone}")
        return 2

    now = datetime.now(time_zone)
    period_end = now.replace(hour=0, minute=0, second=0, microsecond=0)
    period_start = period_end - timedelta(days=7)

    project_keys = [key.strip() for key in args.project.split(",") if key.strip()]
    project_filter = " OR ".join(f"project = {key}" for key in project_keys)
    jql = args.jql.strip() or (
        f"({project_filter}) "
        "AND issuetype in (Epic, Story, Task, Bug, Impediment) "
        "ORDER BY updated DESC"
    )

    client = JiraClient(base_url, username, api_token)
    try:
        issues = client.fetch_issues(jql)
    except JiraError as exc:
        print(f"Jira error: {exc}")
        return 1

    data = ReportData(
        issues=issues,
        team=args.team,
        jira_scope=args.project,
        period_start=period_start,
        period_end=period_end,
        time_zone=args.time_zone,
        generated_at=now,
    )
    report = render_report(data, base_url)
    output_dir = Path(args.output_dir)
    output_dir.mkdir(parents=True, exist_ok=True)
    output_file = output_dir / f"weekly-status-{now.strftime('%Y-%m-%d')}.md"
    output_file.write_text(report, encoding="utf-8")
    print(f"Created {output_file}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
