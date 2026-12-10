# Instruction Catalog

Each entry below is an instruction file with a one-line description. Optional sub-fields after `+`:
- **Keywords** — trigger words or phrases: if a user's request matches, load this instruction.
- **Target** — file glob pattern: if the current file or context matches, consider this instruction relevant.
- **Exceptions** — edge cases or clarifications that do not fit in the one-line description.

---

- [`./instructions/creating-instructions/SKILL.md`](./creating-instructions/SKILL.md) — Create, update, organize, and publish tool-agnostic instruction files and skills.
  + Keywords: create instruction, update instruction, creating instructions, main.agent.md, Copilot prompt, Cursor rule, Claude command
  + Target: `instructions/**`, `.github/prompts/**`, `.cursor/rules/**`, `.claude/**`

- [`./instructions/create-status-report.agent.md`](./create-status-report.agent.md) — Generate a concise weekly status report in Markdown.
  + Keywords: status report, weekly report, accomplishments, blockers, next week
  + Target: `work/reports/**`, `**/*status*.md`

- [`./instructions/write-meeting-notes.agent.md`](./write-meeting-notes.agent.md) — Summarize a meeting with decisions and assigned action items.
  + Keywords: meeting notes, meeting summary, minutes, action items, owners
  + Target: `**/*meeting*.md`, `notes.md`

- [`./instructions/generate-jira-query.agent.md`](./generate-jira-query.agent.md) — Generate valid Jira Query Language for common reporting scenarios.
  + Keywords: JQL, Jira query, recently completed, in progress, blocked work, overdue work
  + Target: `**/*.py`, `**/*jira*.md`