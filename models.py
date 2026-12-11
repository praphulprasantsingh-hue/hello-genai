from dataclasses import dataclass, field
from datetime import datetime
from typing import Optional


@dataclass
class Issue:
    key: str
    summary: str
    assignee: str = "Unassigned"
    issue_type: str = "Not set"
    priority: str = "Not set"
    status: str = "Not set"
    status_category: str = "Not set"
    due_date: str = "Not set"
    created: str = "Not set"
    resolved: str = "Not set"
    sprint: str = "Not set"
    sap_workstream: str = "Not set"
    sap_phase: str = "Not set"
    transport_id: str = "Not set"
    environment: str = "Not set"
    labels: list[str] = field(default_factory=list)
    blocked: Optional[bool] = None
    story_points: Optional[float] = None
    milestone_name: str = "Not set"
    milestone_target_date: str = "Not set"
    milestone_status: str = "Not set"
    milestone_progress: Optional[float] = None


@dataclass
class ReportData:
    issues: list[Issue]
    team: str
    jira_scope: str
    period_start: datetime
    period_end: datetime
    time_zone: str
    generated_at: datetime
    data_status: str = "Complete"
