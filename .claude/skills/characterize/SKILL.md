---
name: characterize
description: "Find untested behavior and write characterization tests that pass on the current code before refactoring. Use before restructuring code that lacks tests."
disable-model-invocation: true
---
# Characterize before refactoring

Task: the file or function the user typed after the command. If empty, ask.

1. Do not edit source files. List the behaviors of the target that no test covers: specific inputs and the current outputs (status codes, JSON, database effects).
2. Write characterization tests for the two most valuable gaps. They must PASS on the current code, even if the current behavior looks wrong. Do not fix anything.
3. Run `npm test` and report the result.

Anything that looks like a bug goes in a "Parking lot" list (file, why it worries you), not into this change.
Finish with "Verify": the two new tests pass on unchanged code, and the parking lot.
