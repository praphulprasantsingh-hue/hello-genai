import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

from tools.validate_with_ai import find_targets, validate_file


class ValidateWithAiTests(unittest.TestCase):
    def test_finds_targets_in_sorted_order(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            (root / "modules" / "module-02").mkdir(parents=True)
            (root / "modules" / "module-01").mkdir(parents=True)
            (root / "modules" / "module-02" / "walkthrough.md").write_text(
                "second", encoding="utf-8"
            )
            (root / "modules" / "module-01" / "walkthrough.md").write_text(
                "first", encoding="utf-8"
            )

            targets = find_targets(root, "modules/**/walkthrough.md")

            self.assertEqual(
                [target.relative_to(root).as_posix() for target in targets],
                [
                    "modules/module-01/walkthrough.md",
                    "modules/module-02/walkthrough.md",
                ],
            )

    def test_each_file_uses_one_fresh_process_and_saves_output(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            target = root / "modules" / "module-01" / "walkthrough.md"
            target.parent.mkdir(parents=True)
            target.write_text("# Module 01\n", encoding="utf-8")
            instruction = root / "modules" / "validation-rules.md"
            instruction.write_text("# Rules\n", encoding="utf-8")
            output_dir = root / "results"

            with patch("tools.validate_with_ai.subprocess.run") as run:
                run.return_value.returncode = 0
                run.return_value.stdout = "No issues found\n"
                run.return_value.stderr = ""

                succeeded, output_path = validate_file(
                    root=root,
                    instruction_path=instruction,
                    instruction=instruction.read_text(encoding="utf-8"),
                    target=target,
                    output_dir=output_dir,
                    ai_command="copilot",
                    ai_arguments=["--allow-all", "-s"],
                )

            self.assertTrue(succeeded)
            run.assert_called_once()
            command = run.call_args.args[0]
            self.assertEqual(command[:2], ["copilot", "-p"])
            self.assertIn("# Rules", command[2])
            self.assertIn("# Module 01", command[2])
            self.assertEqual(output_path, output_dir / "modules" / "module-01" / "walkthrough.md.result.md")
            self.assertEqual(output_path.read_text(encoding="utf-8"), "No issues found\n")


if __name__ == "__main__":
    unittest.main()
