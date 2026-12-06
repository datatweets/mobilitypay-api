# Working agreement: how we use AI to build software

Read this first. Every playbook follows it.

## Five questions to answer before you hand a task to an AI

These come from the Claude Code best-practices guide; they apply to any agent.

1. **Does it know what "done" looks like?** A spec, acceptance criteria, or a failing test it must turn green.
2. **Can it check its own work?** The test command is written in `AGENTS.md`; the agent runs it.
3. **What may it touch?** Name the files or the step. Keep command approvals on while learning.
4. **What stops it?** One step per request; stop after each step; revert and refine if it drifts.
5. **Who signs off?** You read the diff, you run the tests, you own the merge.

## Four rules

1. **Evidence over confidence.** Make the AI cite file and line, then check one claim yourself.
2. **Small steps, green tests, commit.** If a step is too big to review in a few minutes, split it.
3. **The human owns the diff.** Never merge what you cannot explain.
4. **More autonomy only with more verification.** Tests and review come first, then freedom.

## The loop for any change

**Understand** (read-only) → **Specify** (what, testable) → **Plan** (small steps) → **Tests first** (red) → **Implement** (green, one step) → **Review** (read-only, prove each finding) → **Ship** (PR text, honest "unknown").

## Context hygiene

- Start a **new chat** for each task (Cursor: `Cmd+Shift+L`; Claude Code: `/clear`). A long, confused conversation costs more and gets worse.
- If the result is wrong, **go back to the spec or plan**, revert, and refine. Do not patch on top of a bad attempt.
- Put facts the agent cannot discover (commands, conventions, "never edit X") in `AGENTS.md`. Do not put in what it can read from the code.
- Rules that must **always** hold (never read `.env`, never edit generated files) belong in configuration the tool enforces (permission rules, hooks), not only in a prompt.

## Where this is heading

The discipline above is also the foundation of an **AI software factory**: specs in, automated gates, holdout scenarios, human sign-off. See Playbook 7.

## Parking lot

When you notice a problem that is out of scope, write it down (file, why it worries you) and do not fix it in this change. Deciding what is out of scope is part of the job.

## The commands in this repo

Type `/` in Cursor or Claude Code. These skills live in `.claude/skills/` and work in both tools:

| Command | Use it to |
|---|---|
| `/understand` | explain code or trace a request (read-only) |
| `/impact` | see what a change could break (read-only) |
| `/spec` | turn a ticket into a testable spec |
| `/plan-from-spec` | plan small steps against the spec |
| `/tests-first` | write failing tests, one per acceptance criterion |
| `/implement-step` | make named tests pass, one step |
| `/debug-hypotheses` | find a cause from evidence, no fixes |
| `/characterize` | add tests that pin current behavior |
| `/refactor-steps` | restructure without changing behavior |
| `/review-change` | read-only review with proofs |
| `/review-security` | read-only security review (OWASP themes) |
| `/pr-text` | commit message and PR description |

Each command ends with a **Verify** list: that is your job, not the AI's.
