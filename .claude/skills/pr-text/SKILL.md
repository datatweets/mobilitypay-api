---
name: pr-text
description: "Write a commit message and pull request description from the diff: why, what changed, risks, how it was tested. States unknown where it cannot tell. Use when the change is done and tests are green."
disable-model-invocation: true
---
# Commit message and PR description

Task: the diff or range the user typed after the command (for example `git diff main HEAD`). If empty, use the changes on this branch against main.

Write:
1. A commit message: title under 70 characters.
2. A PR description with: **Why**, **What changed** (3 bullets maximum), **Risks**, **How it was tested**.

Only state what you can see in the diff or the test files. If you cannot tell, write "unknown". Do not claim tests passed unless you ran them in this session.
Finish with "Verify": every "unknown" the human must replace with the truth.
