import base64
import json
from typing import Iterable
from urllib.error import HTTPError, URLError
from urllib.parse import quote
from urllib.request import Request, urlopen

from models import Issue


class JiraError(RuntimeError):
    pass


class JiraClient:
    def __init__(
        self,
        base_url: str,
        username: str,
        api_token: str,
        timeout: int = 30,
        story_points_field: str = "customfield_10016",
        milestone_name_field: str = "customfield_milestone_name",
        milestone_target_date_field: str = "customfield_milestone_date",
        milestone_status_field: str = "customfield_milestone_status",
        milestone_progress_field: str = "customfield_milestone_progress",
    ):
        self.base_url = base_url.rstrip("/")
        self.timeout = timeout
        self.story_points_field = story_points_field
        self.milestone_name_field = milestone_name_field
        self.milestone_target_date_field = milestone_target_date_field
        self.milestone_status_field = milestone_status_field
        self.milestone_progress_field = milestone_progress_field
        credentials = base64.b64encode(f"{username}:{api_token}".encode("utf-8")).decode("ascii")
        self.headers = {
            "Accept": "application/json",
            "Authorization": f"Basic {credentials}",
        }

    def fetch_issues(self, jql: str, fields: Iterable[str] | None = None) -> list[Issue]:
        requested_fields = list(fields or (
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
            "customfield_10016",
        ))
        issues: list[Issue] = []
        start_at = 0
        max_results = 100

        while True:
            body = json.dumps({
                "jql": jql,
                "startAt": start_at,
                "maxResults": max_results,
                "fields": requested_fields,
            }).encode("utf-8")

            request = Request(
                f"{self.base_url}/rest/api/2/search",
                data=body,
                headers={**self.headers, "Content-Type": "application/json"},
                method="POST",
            )
            try:
                with urlopen(request, timeout=self.timeout) as response:
                    payload = json.loads(response.read().decode("utf-8"))
            except HTTPError as exc:
                if exc.code in (401, 403):
                    raise JiraError("Jira authentication failed. Check JIRA_EMAIL and JIRA_API_TOKEN.") from exc
                raise JiraError(f"Jira request failed with HTTP {exc.code}.") from exc
            except URLError as exc:
                raise JiraError("Unable to connect to Jira. Check JIRA_BASE_URL and network connectivity.") from exc
            except json.JSONDecodeError as exc:
                raise JiraError("Jira returned an invalid JSON response.") from exc

            page = payload.get("issues") or []
            if not isinstance(page, list):
                raise JiraError("Jira returned an invalid issues list.")
            issues.extend(self._normalize_issue(item) for item in page)

            total = payload.get("total")
            if payload.get("isLast") is True:
                break
            if isinstance(total, int):
                start_at += len(page)
                if start_at >= total:
                    break
                continue
            if len(page) < max_results:
                break
            start_at += len(page)

        return issues

    def _normalize_issue(self, item: dict) -> Issue:
        fields = item.get("fields") or {}
        assignee = fields.get("assignee") or {}
        issue_type = fields.get("issuetype") or {}
        priority = fields.get("priority") or {}
        status = fields.get("status") or {}
        status_category = status.get("statusCategory") or {}
        sprint_values = fields.get("sprint") or []
        sprint_name = "Not set"
        if isinstance(sprint_values, list) and sprint_values:
            sprint = sprint_values[-1]
            if isinstance(sprint, dict):
                sprint_name = sprint.get("name") or "Not set"
            elif isinstance(sprint, str):
                sprint_name = sprint

        def custom_value(field_name: str) -> str:
            value = fields.get(field_name)
            if value is None:
                return "Not set"
            if isinstance(value, list):
                if not value:
                    return "Not set"
                value = value[0]
            if isinstance(value, dict):
                return value.get("value") or value.get("name") or "Not set"
            return str(value)

        def numeric_value(field_name: str) -> float | None:
            value = fields.get(field_name)
            if value is None:
                return None
            if isinstance(value, dict):
                value = value.get("value")
            try:
                return float(value)
            except (TypeError, ValueError):
                return None

        issue_type_name = issue_type.get("name") or "Not set"
        flagged = fields.get("flagged")
        blocked = bool(flagged) if flagged is not None else None
        if issue_type_name.lower() == "impediment":
            blocked = True

        return Issue(
            key=item.get("key", "Not set"),
            summary=fields.get("summary") or "Not set",
            assignee=assignee.get("displayName") or "Unassigned",
            issue_type=issue_type_name,
            priority=priority.get("name") or "Not set",
            status=status.get("name") or "Not set",
            status_category=status_category.get("name") or "Not set",
            due_date=fields.get("duedate") or "Not set",
            created=fields.get("created") or "Not set",
            resolved=fields.get("resolutiondate") or "Not set",
            sprint=sprint_name,
            sap_workstream=custom_value("customfield_sap_workstream"),
            sap_phase=custom_value("customfield_sap_phase"),
            transport_id=custom_value("customfield_transport_id"),
            environment=custom_value("customfield_environment"),
            labels=fields.get("labels") or [],
            blocked=blocked,
            story_points=numeric_value(self.story_points_field),
            milestone_name=custom_value(self.milestone_name_field),
            milestone_target_date=custom_value(self.milestone_target_date_field),
            milestone_status=custom_value(self.milestone_status_field),
            milestone_progress=numeric_value(self.milestone_progress_field),
        )

    def issue_url(self, key: str) -> str:
        return f"{self.base_url}/browse/{quote(key, safe='')}"
