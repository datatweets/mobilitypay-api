---
name: review-change
description: "Read-only code review of a diff or file for correctness: findings with severity, file:line, proof, grouped by root cause, unverified claims marked. Use before opening a pull request."
disable-model-invocation: true
---
# Review (read-only)

Task: the file, branch or diff the user typed after the command (for example `git diff main`). If empty, review the uncommitted and branch changes against main.

Do not edit any file.
For each finding give: severity, `file:line`, a one-line reason, and how the human can PROVE it (a request or a test).
Group findings only when they truly share one root cause, and say why. Mark anything you are unsure about as "unverified". Do not invent file names, columns or functions: if you did not read it, say so.
Check against AGENTS.md "Code Review Rules" and flag behavior changes that lack a test.

Finish with "Verify": the 3 findings the human should reproduce first.
