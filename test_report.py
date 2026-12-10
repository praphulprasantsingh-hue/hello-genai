import unittest
from datetime import datetime, timezone

from models import Issue, ReportData
from report import deduplicate, issue_link, render_report


class ReportTests(unittest.TestCase):
    def test_deduplicates_issue_keys(self):
        issues = [
            Issue(key="SAP-1", summary="One"),
            Issue(key="SAP-1", summary="Duplicate"),
        ]
        self.assertEqual([issue.key for issue in deduplicate(issues)], ["SAP-1"])

    def test_missing_assignee_is_unassigned(self):
        issue = Issue(key="SAP-2", summary="Missing owner")
        report = render_report(
            ReportData(
                issues=[issue],
                team="SAP Team",
                jira_scope="SAP",
                period_start=datetime(2026, 12, 1, tzinfo=timezone.utc),
                period_end=datetime(2026, 12, 8, tzinfo=timezone.utc),
                time_zone="UTC",
                generated_at=datetime(2026, 12, 8, tzinfo=timezone.utc),
            ),
            "https://jira.example.com",
        )
        self.assertIn("Unassigned", report)

    def test_issue_link_is_generated(self):
        issue = Issue(key="SAP-3", summary="Linked issue")
        self.assertEqual(
            issue_link(issue, "https://jira.example.com"),
            "[SAP-3](https://jira.example.com/browse/SAP-3)",
        )


if __name__ == "__main__":
    unittest.main()
