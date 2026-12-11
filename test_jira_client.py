import json
import unittest
from unittest.mock import MagicMock, patch

from jira_client import JiraClient


def jira_response(payload):
    response = MagicMock()
    response.__enter__.return_value.read.return_value = json.dumps(payload).encode("utf-8")
    return response


class JiraClientTests(unittest.TestCase):
    @patch("jira_client.urlopen")
    def test_fetches_all_pages_and_normalizes_metrics_fields(self, urlopen):
        urlopen.side_effect = [
            jira_response({
                "issues": [{
                    "key": "SAP-1",
                    "fields": {
                        "summary": "First",
                        "status": {
                            "name": "Done",
                            "statusCategory": {"name": "Done"},
                        },
                        "customfield_10016": 5,
                        "customfield_milestone_name": "Release",
                        "customfield_milestone_date": "2026-12-31",
                        "customfield_milestone_status": "On track",
                        "customfield_milestone_progress": 40,
                        "flagged": ["blocked"],
                    },
                }],
                "total": 2,
                "isLast": False,
            }),
            jira_response({
                "issues": [{
                    "key": "SAP-2",
                    "fields": {"summary": "Second"},
                }],
                "total": 2,
                "isLast": True,
            }),
        ]
        client = JiraClient(
            "https://jira.example.com",
            "user@example.com",
            "token",
        )

        issues = client.fetch_issues("project = SAP")

        self.assertEqual([issue.key for issue in issues], ["SAP-1", "SAP-2"])
        self.assertEqual(issues[0].story_points, 5)
        self.assertEqual(issues[0].milestone_name, "Release")
        self.assertEqual(issues[0].milestone_progress, 40)
        self.assertTrue(issues[0].blocked)
        self.assertEqual(urlopen.call_count, 2)


if __name__ == "__main__":
    unittest.main()
