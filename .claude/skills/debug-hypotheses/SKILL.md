---
name: debug-hypotheses
description: "Debug from evidence: ranked hypotheses with confirming evidence, reproduction outside the repo, no file changes. Use when a bug report arrives and the cause is unknown."
disable-model-invocation: true
---
# Debug: hypotheses first (no fixes)

Task: the bug report the user typed after the command, with real numbers if possible. If empty, ask for the symptom.

Do not change any file in the repo yet.
1. Give 3 hypotheses ranked by likelihood. For each, say what evidence would confirm or refute it.
2. Reproduce the symptom with a script OUTSIDE the repo (use a temp folder) and tell me which hypothesis the evidence supports. Show the command and the output.
3. List what else could be affected by the same cause, including data already stored.

Finish with "Verify": the exact command the human should run to reproduce the symptom themselves. Next steps for the human (not for you now): write ONLY a failing regression test, then ask for the smallest possible fix without modifying tests.
