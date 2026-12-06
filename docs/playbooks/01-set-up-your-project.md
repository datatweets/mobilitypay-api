# Playbook 1: Set up a project so the AI works well in it

**Goal:** in 30 minutes, give any repo the minimum an AI agent needs to be useful and safe.
**Use when:** starting to use Cursor or Claude Code on a project, or when the agent keeps repeating the same mistake.
**You need:** a repo with a test command.

## Steps

| # | You do | Check |
|---|---|---|
| 1 | Write `AGENTS.md` at the repo root: exact **commands** (install, test, run), **conventions** the agent would get wrong (for example "money is integer cents", "SQL uses bound parameters"), **working rules** ("run tests after every change", "do not edit existing tests to make them pass", "do not add dependencies without asking") and **code review rules**. Keep it under one page. | Every line is something the agent cannot discover by reading the code. No platitudes such as "write clean code". |
| 2 | **Claude Code:** add `CLAUDE.md` containing one line, `@AGENTS.md`. **Cursor:** it reads `AGENTS.md` directly; optionally add `.cursor/rules/project.mdc` for always-on rules. | Ask the agent "which project rules do you have?" and compare with the file. Claude Code does not load `AGENTS.md` by itself without `CLAUDE.md`. |
| 3 | Copy the skills folder `.claude/skills/` (12 skills) into the project. Both tools load it. | Type `/` and see `/spec`, `/tests-first`, `/review-change` in the menu. |
| 4 | Copy `specs/templates/` (feature spec, bug report, refactor brief) and `.github/pull_request_template.md`. | A teammate can open a template and fill it without help. |
| 5 | Decide the **permission mode**. Cursor: keep command approvals on. Claude Code (v2.1.263 starts in **auto** mode): press `Shift+Tab` to manual, accept edits or plan. | The bottom line of the Claude Code terminal shows the mode. |
| 6 | Run `/understand` on one important file and `/review-change` on your latest commit. | The answers cite real files and lines. If they do not, tighten `AGENTS.md`. |
| 7 | Put **must-never** rules in configuration, not prose: permission deny rules or hooks for things like reading `.env` or editing generated code. | A prompt can be ignored; configuration cannot. |

## Done means

- [ ] `AGENTS.md` (and `CLAUDE.md` if you use Claude Code) is in the repo and short
- [ ] The test command runs from a clean checkout
- [ ] The 12 skills show up after typing `/`
- [ ] You know which permission mode you are in

## Common failures

- A 500-line `AGENTS.md`: the agent ignores most of it. Cut it.
- Generated "best practices" text nobody read: stale instructions are worse than none.
- Adding emphasis (CAPITALS) to a rule that keeps being broken: make it a hook or permission rule instead.
- Rules that duplicate the code or `package.json`.

## Keep it alive

When the agent makes the same mistake twice, or a review catches something it should have known, add one line to `AGENTS.md`.
