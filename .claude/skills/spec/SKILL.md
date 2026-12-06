---
name: spec
description: "Turn a ticket into a testable spec: goal, API contract, acceptance criteria (Given/When/Then), edge cases, out of scope, open questions. Does not write code. Use before planning a feature."
disable-model-invocation: true
---
# Spec from a ticket (no code)

Task: the ticket text the user typed after the command. If empty, ask for the ticket.

Do not write code and do not edit source files. You may read the repo to ground the spec. Follow the conventions in AGENTS.md. Use the structure of `specs/templates/feature-spec.md`.

Write the spec with:
1. **Goal** (2 sentences)
2. **Contract** (route, auth, headers, body, success, errors with status and code), only where the ticket or the repo conventions determine it
3. **Acceptance criteria**: numbered AC-1, AC-2... in Given / When / Then form. Each must be testable by ONE automated test
4. **Edge cases and errors**
5. **Out of scope**
6. **Open questions** that need a human decision

Rules: do NOT invent behavior the ticket does not state. List it as an open question instead. If you propose a default, label it "PROPOSED".

Save the spec to `specs/<short-name>.md` only if the user asked you to; otherwise print it. Finish with "Verify": which decisions in this draft belong to the human, and which criteria you could not make testable.
