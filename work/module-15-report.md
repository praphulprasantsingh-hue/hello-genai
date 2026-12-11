# Module 15 Completion Report

## Script Metadata
- Filename: `tools/validate_with_ai.py`
- Language: Python
- Purpose: Processes Markdown walkthrough files in batches, invokes a fresh AI CLI process for each file with validation rules and file contents, and saves each result to an individual output file.

## Script Contents

````python
#!/usr/bin/env python3

import argparse
import shutil
import subprocess
import sys
from pathlib import Path
from typing import Sequence


def build_argument_parser() -> argparse.ArgumentParser:
    parser = argparse.ArgumentParser(
        description="Validate files with a fresh AI CLI invocation per file."
    )
    parser.add_argument(
        "--instruction",
        type=Path,
        default=Path("modules/validation-rules.md"),
    )
    parser.add_argument(
        "--target-pattern",
        default="modules/**/walkthrough.md",
        help="Glob pattern relative to the repository root.",
    )
    parser.add_argument(
        "--output-dir",
        type=Path,
        default=Path("work/validation-results"),
    )
    parser.add_argument(
        "--ai-command",
        default="copilot",
        help="AI CLI executable.",
    )
    parser.add_argument(
        "--ai-arguments",
        nargs="*",
        default=["--allow-all", "-s"],
        help="Arguments appended after the prompt argument.",
    )
    parser.add_argument(
        "--dry-run",
        action="store_true",
        help="List matched target files without invoking the AI CLI.",
    )
    return parser


def find_targets(root: Path, pattern: str) -> list[Path]:
    return sorted(
        path
        for path in root.glob(pattern)
        if path.is_file()
    )


def resolve_ai_command(command: str) -> str:
    if sys.platform == "win32" and command == "copilot":
        executable = shutil.which("copilot.exe")
        if executable:
            return executable
    return command


def build_prompt(
    instruction_path: Path,
    instruction: str,
    target_path: Path,
    target: str,
) -> str:
    prompt = (
        "Apply the validation rules below to the target file.\n"
        "Report every issue and return 'No issues found' when none are found.\n\n"
        f"Instruction file: {instruction_path}\n"
        "```markdown\n"
        f"{instruction.rstrip()}\n"
        "```\n\n"
        f"Target file: {target_path}\n"
        "```markdown\n"
        f"{target.rstrip()}\n"
        "```\n"
    )
    return prompt.replace("\r\n", "\n").replace("\r", "\n").replace("\n", "\\n")


def output_path_for(output_dir: Path, root: Path, target: Path) -> Path:
    relative_target = target.relative_to(root)
    return output_dir / relative_target.parent / f"{relative_target.name}.result.md"


def validate_file(
    *,
    root: Path,
    instruction_path: Path,
    instruction: str,
    target: Path,
    output_dir: Path,
    ai_command: str,
    ai_arguments: Sequence[str],
) -> tuple[bool, Path]:
    prompt = build_prompt(
        instruction_path,
        instruction,
        target,
        target.read_text(encoding="utf-8"),
    )
    command = [resolve_ai_command(ai_command), "-p", prompt, *ai_arguments]
    result = subprocess.run(
        command,
        cwd=root,
        capture_output=True,
        text=True,
        check=False,
    )

    output_path = output_path_for(output_dir, root, target)
    output_path.parent.mkdir(parents=True, exist_ok=True)
    output = result.stdout
    if result.stderr:
        output += f"\n\nCLI stderr:\n{result.stderr}"
    output_path.write_text(output.rstrip() + "\n", encoding="utf-8")
    return result.returncode == 0, output_path


def main(argv: Sequence[str] | None = None) -> int:
    args = build_argument_parser().parse_args(argv)
    root = Path.cwd()
    instruction_path = args.instruction
    if not instruction_path.is_absolute():
        instruction_path = root / instruction_path
    targets = find_targets(root, args.target_pattern)

    if not targets:
        print(f"No target files matched: {args.target_pattern}", file=sys.stderr)
        return 1

    print(f"Found {len(targets)} target file(s):")
    for target in targets:
        print(f"- {target.relative_to(root).as_posix()}")

    if args.dry_run:
        print("Dry run: no AI CLI calls made.")
        return 0

    instruction = instruction_path.read_text(encoding="utf-8")
    failed = False
    for target in targets:
        succeeded, output_path = validate_file(
            root=root,
            instruction_path=instruction_path,
            instruction=instruction,
            target=target,
            output_dir=args.output_dir,
            ai_command=args.ai_command,
            ai_arguments=args.ai_arguments,
        )
        status = "validated" if succeeded else "failed"
        print(f"{status}: {target.relative_to(root).as_posix()} -> {output_path}")
        failed = failed or not succeeded

    return 1 if failed else 0


if __name__ == "__main__":
    raise SystemExit(main())
````

## Parameters

| Parameter | Description | Default |
|-----------|-------------|---------|
| `--instruction` | Instruction file supplied to the AI CLI for every target. | `modules/validation-rules.md` |
| `--target-pattern` | Glob pattern identifying target files relative to the repository root. | `modules/**/walkthrough.md` |
| `--output-dir` | Directory where individual result files are saved. | `work/validation-results` |
| `--ai-command` | AI CLI executable to invoke. | `copilot` |
| `--ai-arguments` | Additional arguments appended after the prompt argument. | `--allow-all -s` |
| `--dry-run` | List matched target files without invoking the AI CLI. | Disabled |

## Test Run Output

```text
Found 2 target file(s):
- modules/module-01/walkthrough.md
- modules/module-02/walkthrough.md
validated: modules/module-01/walkthrough.md -> work\module-15-test-results\modules\module-01\walkthrough.md.result.md
validated: modules/module-02/walkthrough.md -> work\module-15-test-results\modules\module-02\walkthrough.md.result.md
```

Dry-run verification:

```text
Found 2 target file(s):
- modules/module-01/walkthrough.md
- modules/module-02/walkthrough.md
Dry run: no AI CLI calls made.
```
