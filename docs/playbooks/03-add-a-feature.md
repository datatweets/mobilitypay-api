# Playbook 3: Add a feature, spec first

**Goal:** ship a feature where every requirement is a criterion, every criterion has a test, and you read every diff.
**Use when:** a ticket asks for new behavior.
**Mode:** Cursor **Ask** to draft the spec, **Plan** to plan against it, then **Agent** for the tests and each implementation step. Claude Code: **plan** mode, then **accept edits**.
**Time:** about 90 minutes for a feature the size of the workshop's refunds.

## Steps

| # | You do | Skill or prompt | Check |
|---|---|---|---|
| 1 | Understand the area you will touch. | `/understand`, `/impact` (Playbook 2) | Impact lists are written down. |
| 2 | **Write 3 acceptance criteria yourself** before asking the AI. | | They are in your own words. |
| 3 | Draft the spec with the AI, then **review it like a teammate's**. | `/spec <ticket>` (copy `specs/templates/feature-spec.md` to `specs/<name>.md`) | What is missing? What did it **invent** (routes, error codes, statuses)? Which decisions are yours? Which criteria cannot be tested? |
| 4 | Merge the best of both into one spec; resolve open questions. | | A teammate could write one test from every criterion. |
| 5 | Plan against the spec. | `/plan-from-spec specs/<name>.md` (Cursor: Plan mode) | Every AC is mapped to a test. 3 to 5 steps, each reviewable. Edit the plan before building. |
| 6 | Create a branch. Write the tests. | `/tests-first specs/<name>.md` | Old tests pass; new tests fail for the right reason (feature missing, not a typo). A new test that already passes is suspicious. Commit the tests. |
| 7 | Implement **one plan step at a time**. | `/implement-step step 1, AC-1 and AC-2` | Read the diff. No test changed, no new dependency, no unrelated cleanup. Run `npm test` yourself. Commit. Repeat. |
| 8 | Fill the traceability table (AC to test to pass). | | Every criterion has a test; every test has a criterion. |
| 9 | Review against the spec. | `/review-change git diff main` then `/review-security` | Reproduce the top findings yourself. |
| 10 | Write the PR. | `/pr-text git diff main HEAD` | Replace every "unknown" with the truth. |

## Done means

- [ ] Spec agreed and in `specs/`
- [ ] `npm test` green, new tests included, old tests unchanged
- [ ] Traceability table complete
- [ ] Three or more commits; each step reviewed
- [ ] You can name one AI suggestion you rejected, and why

## Common failures

- A vague ticket in, confident wrong feature out: do step 3 and 4 properly.
- One giant prompt ("implement the feature"): split into steps.
- The agent edits a test to make it pass: reject and say "do not modify tests".
- Passing tests that miss requirements: in the workshop the agent's tests passed but missed that refunds were not in the history, and that an idempotency key could be reused on another transaction. Passing tests only prove what they cover. Review against the spec.
- Agent summaries with wrong numbers (for example "26 pre-existing tests pass" when it was 25): run the suite yourself.

## Worked example

Ticket: "Customers can request a full or partial refund of a completed payment." The spec on tag `m3-spec` (`specs/refund-spec.md`) has 12 acceptance criteria. The reference implementation is on tag `m4-feature`: compare it with yours with `git diff m3-spec m4-feature`.
