---
name: tests-first
description: "Write failing tests from a spec, one per acceptance criterion, without implementing the feature (red phase of TDD). Use before writing feature code."
disable-model-invocation: true
---
# Tests first (red)

Task: the spec path or acceptance criteria the user typed after the command. If empty, ask.

We are doing test-driven development.
1. Write ONLY tests: one test per acceptance criterion, named with its AC number. Use the existing helpers in `tests/helpers.js`. Do NOT implement the feature and do NOT create mock implementations of it.
2. Do not modify any existing test.
3. Run `npm test`. Report how many new tests fail and why. Failing for the right reason means the feature is missing (for example a 404), not a typo or a broken import.
4. Report honestly if any new test already passes and explain why.

Finish with "Verify": a table AC to test name to failing reason, and the count of old tests still passing (run the suite yourself, do not trust a summary).
