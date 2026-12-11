import tempfile
import unittest
from io import StringIO
from pathlib import Path
from unittest.mock import patch

from tools.validate_with_ai import (
    build_prompt,
    find_targets,
    main,
    resolve_ai_command,
    validate_file,
)


class ValidateWithAiTests(unittest.TestCase):
    @patch("tools.validate_with_ai.sys.platform", "win32")
    @patch("tools.validate_with_ai.shutil.which", return_value="C:\\copilot.exe")
    def test_resolves_copilot_executable_on_windows(self, _which):
        self.assertEqual(resolve_ai_command("copilot"), "C:\\copilot.exe")

    def test_prompt_is_single_line_for_windows_cli(self):
        prompt = build_prompt(
            Path("modules/validation-rules.md"),
            "# Rules\n\n1. Check the file.",
            Path("modules/module-01/walkthrough.md"),
            "# Module\n\n## Summary\n\nText.",
        )

        self.assertNotIn("\n", prompt)
        self.assertIn("\\n", prompt)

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

    def test_dry_run_lists_targets_without_invoking_ai(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            target = root / "modules" / "module-01" / "walkthrough.md"
            target.parent.mkdir(parents=True)
            target.write_text("# Module 01\n", encoding="utf-8")
            output = StringIO()

            with (
                patch("tools.validate_with_ai.Path.cwd", return_value=root),
                patch("tools.validate_with_ai.validate_file") as validate,
                patch("sys.stdout", output),
            ):
                result = main(
                    [
                        "--target-pattern",
                        "modules/**/walkthrough.md",
                        "--dry-run",
                    ]
                )

            self.assertEqual(result, 0)
            validate.assert_not_called()
            self.assertIn(
                "modules/module-01/walkthrough.md",
                output.getvalue(),
            )
            self.assertIn("Dry run: no AI CLI calls made.", output.getvalue())

    def test_each_file_uses_one_fresh_process_and_saves_output(self):
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            target = root / "modules" / "module-01" / "walkthrough.md"
            target.parent.mkdir(parents=True)
            target.write_text("# Module 01\n", encoding="utf-8")
            instruction = root / "modules" / "validation-rules.md"
            instruction.write_text("# Rules\n", encoding="utf-8")
            output_dir = root / "results"

            with (
                patch(
                    "tools.validate_with_ai.resolve_ai_command",
                    return_value="copilot",
                ),
                patch("tools.validate_with_ai.subprocess.run") as run,
            ):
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
