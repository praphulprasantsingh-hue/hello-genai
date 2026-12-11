import unittest
from datetime import datetime, timezone

from models import Issue
from tools.metrics import calculate_metrics, render_markdown


class MetricsTests(unittest.TestCase):
    def setUp(self):
        self.start = datetime(2026, 12, 1, tzinfo=timezone.utc)
        self.end = datetime(2026, 12, 8, tzinfo=timezone.utc)

    def issue(self, **overrides):
        values = {
            "key": "SAP-1",
            "summary": "Test issue",
            "status_category": "Done",
            "resolved": "2026-12-05T10:00:00+00:00",
            "created": "2026-11-20T10:00:00+00:00",
            "due_date": "2026-12-10",
            "sprint": "Sprint 1",
            "blocked": False,
            "story_points": 3,
        }
        values.update(overrides)
        return Issue(**values)

    def calculate(self, issues):
        return calculate_metrics(
            issues,
            self.start,
            self.end,
            "Sprint 1",
            "Sprint 2",
            aging_days=2,
            due_warning_days=3,
        )

    def test_calculates_kpis_and_story_point_velocity(self):
        result = self.calculate([self.issue()])

        self.assertEqual(result.completed.value, 1)
        self.assertEqual(result.velocity.value, 3)
        self.assertEqual(result.carry_over.value, 1)
        self.assertEqual(result.rag, "Green")

    def test_carry_over_uses_previous_sprint_and_resolution_time(self):
        issues = [
            self.issue(key="SAP-1", resolved="2026-11-30T10:00:00+00:00"),
            self.issue(key="SAP-2", status_category="In Progress", resolved="Not set"),
        ]
        result = self.calculate(issues)

        self.assertEqual(result.carry_over.value, 1)

    def test_missing_required_metric_is_not_converted_to_zero(self):
        result = self.calculate([
            self.issue(story_points=None),
        ])

        self.assertIsNone(result.velocity.value)
        self.assertFalse(result.velocity.available)
        self.assertEqual(result.rag, "Not enough data")
        self.assertIn("Not enough data", render_markdown(result))

    def test_rag_is_red_for_blockers_or_aging_risks(self):
        result = self.calculate([
            self.issue(
                status_category="In Progress",
                resolved="Not set",
                blocked=True,
                created="2026-11-01T10:00:00+00:00",
            )
        ])

        self.assertEqual(result.rag, "Red")

    def test_rag_is_amber_for_due_date_risk(self):
        result = self.calculate([
            self.issue(
                status_category="In Progress",
                resolved="Not set",
                due_date="2026-12-10",
                created="2026-12-07T10:00:00+00:00",
            )
        ])

        self.assertEqual(result.rag, "Amber")


if __name__ == "__main__":
    unittest.main()
