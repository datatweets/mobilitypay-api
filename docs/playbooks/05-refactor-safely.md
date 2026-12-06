# Playbook 5: Refactor without changing behavior

**Goal:** make code easier to read and test, and prove behavior did not change.
**Use when:** a function does too much and you need to change or test it.
**Mode:** Cursor **Agent**, one step at a time, stopping after each step. Claude Code: **accept edits**.
**Time:** 45 to 60 minutes.

## Steps

| # | You do | Skill or prompt | Check |
|---|---|---|---|
| 1 | Baseline: tests green, working tree committed. | `npm test` | All pass; you can revert in one command. |
| 2 | Write the brief: why, target, boundary (what must NOT change). | `specs/templates/refactor-brief.md` | Routes, error codes, JSON shape, database effects are listed as fixed. |
| 3 | Find gaps in the safety net and pin two behaviors. | `/characterize src/routes/payments.js` | New tests **pass on the unchanged code**, even if behavior looks wrong. Oddities go to the parking lot. Commit. |
| 4 | Refactor **one step at a time**. | `/refactor-steps payments handler: extract validation, then discount, then a service` | After each step: suite green, **existing tests unchanged**, diff small. The agent stops and waits. Commit each step. |
| 5 | **Side-by-side check.** Send the same requests to the old and new code and compare responses and database rows. Ask the AI to write the comparison script. | "Write a script that runs the same N requests against the code at tag X and at HEAD and diffs the responses and database rows." | Zero differences. Any difference is a behavior change, not a refactor. |
| 6 | Review the diff for scope. | `/review-change git diff <baseline>` | No new error codes, no changed rounding, no "improvements". |
| 7 | Decide where to stop. | | Name what would be over-engineering for this codebase size. |

## Done means

- [ ] Existing tests pass **unchanged**
- [ ] Old and new behavior compared on the same inputs: identical
- [ ] Each function does one thing and can be tested without HTTP
- [ ] A teammate can review the diff in about 10 minutes

## Common failures

- Refactoring with no tests: do step 3 first.
- The agent "improves" behavior (new error codes, different rounding). That is a redesign: revert.
- One huge commit. Commit after every green step.
- Splitting into many tiny files that make the code harder to follow.

## Worked example (workshop repo)

The payment route handler validated input, loaded the user, calculated a discount, checked funds and wrote to the database. It became a `paymentService` with the same behavior: 352 request variants compared old versus new gave identical responses and database rows (47 tests passing). Reference tag: `m6-refactor`.
