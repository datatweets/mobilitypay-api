---
name: implement-step
description: "Implement exactly one step of an agreed plan so that named failing tests pass, without modifying tests. Use during the green phase, one step per request."
disable-model-invocation: true
---
# Implement one step (green)

Task: which plan step and which tests the user typed after the command (for example "step 2, AC-1 to AC-3"). If empty, ask.

1. Implement only that step. Keep the diff small and in scope. Follow AGENTS.md.
2. Make the named failing tests pass. Do NOT modify any test file.
3. Do not add dependencies and do not make unrelated cleanups.
4. Run `npm test` and report the result honestly, including anything still failing.

Finish with "Verify": the files you touched, anything you were tempted to change but left out, and one thing the human should read in the diff (for example where a database transaction starts and ends).
