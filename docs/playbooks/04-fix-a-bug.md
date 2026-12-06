# Playbook 4: Fix a bug from evidence

**Goal:** find the real cause, prove it with a failing test, fix it with the smallest change, and check what else the cause touches.
**Use when:** a bug report arrives and the cause is not yet known.
**Mode:** Cursor **Agent** with "do not change any files" (or **Debug**) until the cause is proven, then **Agent** for the failing test and the fix. Claude Code: **plan** mode, then **accept edits** for the fix.
**Time:** 30 to 45 minutes.

## Steps

| # | You do | Skill or prompt | Check |
|---|---|---|---|
| 1 | Write the report with real numbers. | `specs/templates/bug-report.md` | Symptom, expected, reproduction, scope. |
| 2 | **Reproduce it yourself** (run the app and use `curl`, or write a quick script). | | You see the symptom with your own eyes. Do not take the AI's word. |
| 3 | Ask for hypotheses, not a fix. | `/debug-hypotheses <report>` | Three ranked hypotheses, each with the evidence that would confirm or refute it; a reproduction **outside** the repo; the repo is unchanged (`git status` clean). |
| 4 | Vote on the top hypothesis **before** reading the answer, then compare. | | Note which hypothesis the evidence supports and which it refutes. |
| 5 | Write **only** a failing regression test. | "Write ONLY a failing regression test for this bug. Do not fix it." | Run it: it fails, for the reason in the bug report. |
| 6 | Ask for the smallest fix. | "Make the smallest possible change that makes this test pass. Do not modify tests. Explain why it is safe." | A tiny diff. Whole suite passes. |
| 7 | Re-run your original reproduction from step 2. | | The symptom is gone. |
| 8 | Ask what else the cause touches. | `/impact the same rounding bug in other tiers, refunds and stored data` | Other tiers, other code paths, and **data already stored wrong**. |
| 9 | Write up. | `/pr-text` | "Why" states the root cause in one sentence. |

## Cursor Debug mode (optional)

`Shift+Tab` to **Debug**. It lists hypotheses, adds temporary logging lines (`// #region agent log`) to your source, and gives reproduction steps you run yourself; then press **Proceed**. Cautions: it edits your files (remove the logging before you commit), it applies a fix right after Proceed, and it writes **no test**. The failing-test-first rule is still yours.

## Done means

- [ ] A new test fails before the fix and passes after
- [ ] The whole suite passes
- [ ] The original reproduction behaves correctly
- [ ] Stored bad data is handled or a ticket exists
- [ ] No debug code left in the diff

## Common failures

- The AI fixes first and explains later. Insist on "do not change any files yet".
- A fix with no test, so the bug can return.
- Fixing the symptom (rounding the display) instead of the cause (rounding the charge).
- Forgetting data that was already written wrong.

## Worked example (workshop repo)

Ticket: gold-tier balance shows 8100.95 cents. Cause: the loyalty discount is not rounded to whole cents (`amount * (1 - 0.05)`). Three failing regression tests were written first (37 passed, 3 failed), then the two-line `Math.round` fix made all 40 pass. Reference tag: `m5-bugfix`.
