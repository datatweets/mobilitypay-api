---
name: plan-from-spec
description: "Plan the implementation of an agreed spec in small reviewable steps, mapping each acceptance criterion to a test. Does not write code. Use after the spec is agreed."
disable-model-invocation: true
---
# Plan against the spec (no code)

Task: the path of the spec the user typed after the command (for example `specs/refund-spec.md`). If empty, ask which spec.

Read the spec and the relevant code. Do not edit files.

Produce a plan with:
1. **Files to change** and why (include any schema change and how it is applied)
2. **Steps** (at most 5). Each step is small enough to review in a few minutes and leaves the test suite green
3. **Test map**: for every acceptance criterion, the test that will prove it
4. **Risks** and anything the spec does not say
5. **Out of scope** reminders

Ask me questions if the spec is ambiguous. Finish with "Verify": any acceptance criterion without a test, and any step larger than one reviewable diff.
