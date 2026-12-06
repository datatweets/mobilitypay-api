---
name: refactor-steps
description: "Refactor in small steps with no behavior change, tests green after each step, existing tests untouched. Use after characterization tests exist."
disable-model-invocation: true
---
# Refactor in small steps

Task: the target and the steps the user typed after the command (for example "payments handler: extract validation, then discount, then a service"). If empty, ask.

Constraints:
- No behavior change: same status codes, same JSON, same database effects.
- Do not modify any existing test.
- Do one step, run `npm test`, then STOP and wait for me before the next step.
- Do not rename public routes or error codes. Do not add dependencies.

After each step report: what moved, the test result, and anything that now looks different in behavior (it must be nothing).
Finish with "Verify": offer to write a comparison script that sends the same requests to the old and new code and diffs responses and database rows.
