# Playbook 6: Review and secure a change before it merges

**Goal:** decide whether a change (yours, a teammate's or an AI's) is safe to merge, with each finding proven or rejected.
**Use when:** before every pull request, and when reviewing AI-written code.
**Mode:** read-only. Cursor **Ask** to review a named file; **Agent** with "do not edit any files" when the review needs the diff or must run checks (`/review-change`, `/code-review`). Claude Code: **plan** mode.

## Steps

| # | You do | Skill or prompt | Check |
|---|---|---|---|
| 1 | Run the tests yourself. Read the whole diff, **including test changes**. | `git diff main --stat` | No existing test was weakened or deleted without a reason. |
| 2 | Ask for a read-only review. | `/review-change git diff main` | Findings have severity, `file:line` and a proof. Unsure items are marked unverified. |
| 3 | Run the security pass. | `/review-security src/routes/transactions.js` | Injection (A05), access control (A01), validation, errors, data exposure. |
| 4 | **Prove each finding** with a request or a test before you believe it. | | Real, false positive, or doubtful. Invented names (a column or file that does not exist) are false positives. |
| 5 | **Triage.** | | Real and fixed (with a test), real and deferred (ticket), false positive (say why), style. |
| 6 | Merge duplicates correctly. | | Findings that share a root cause become one fix. **Different** causes stay separate: a missing ownership check is not the same problem as string-built SQL. |
| 7 | Fix each real finding the same way as a bug: failing test first, smallest fix, whole suite. | Playbook 4 | |
| 8 | Optional second opinion: run the same review in the other tool (Cursor and Claude Code). | | Where did they agree, disagree or invent details? |
| 9 | Complete the checklist and write the PR. | `docs/checklists/verification-checklist.md`, `/pr-text` | Every box ticked or explained. |

## Common failures

- Trusting a review because it "found things". Check each one.
- A review limited to the file you named: it misses what you did not point at.
- `/code-review` and `/security-review` in Claude Code review a **diff**; on an unchanged file they report nothing to review. Use `/review-change` or `/review-security` with the file path.
- Over-merging findings (the AI grouped SQL injection and a missing ownership check as one root cause). They need separate fixes and tests.

## Worked example (workshop repo)

Review of `src/routes/transactions.js` found four "critical" items: no ownership check, and three spots of string-built SQL (one root cause). Cursor and Claude Code found the same problems; one Claude Code failure scenario referred to a column that does not exist. Fixed on tag `m7-security`: ownership middleware, bound parameters, an allow-list for `type`, escaped LIKE wildcards, and tests (52 passing).
