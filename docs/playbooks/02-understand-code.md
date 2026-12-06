# Playbook 2: Understand code before you change it

**Goal:** in 15 to 20 minutes, know what a piece of code does, what depends on it, and what you are unsure about, with evidence.
**Use when:** you inherit a file, join a project, or are about to change shared code.
**Mode:** Cursor **Ask**, or Claude Code **plan** mode (`Shift+Tab`): nothing can be edited.

## Steps

| # | You do | Skill or prompt | Check |
|---|---|---|---|
| 1 | Pick the entry point (a route, a job, a function). | `/understand POST /wallets/:id/payments` | Every step names a file and function. A step without a file name is a guess. |
| 2 | Open **two** cited locations and confirm them. | | Mark each claim: confirmed, plausible, wrong. |
| 3 | Ask what it did not look at. | "What did you NOT look at? List your assumptions." | The list is honest, not empty. |
| 4 | Plan the change you intend. | `/impact add a refund transaction type linked to a payment` | The three lists (confirmed, plausible, unknown) are distinct. |
| 5 | Grep for the "plausible" items yourself. | | Each is now confirmed or dropped. |
| 6 | Start a **parking lot**: problems you noticed that are out of scope (an unprotected route, odd rounding). Do not fix them now. | | Each entry has a file and a reason. |

## Done means

- [ ] You can draw the request flow in 5 to 7 lines from memory
- [ ] You verified at least two claims in the code
- [ ] You have a list of risks and a parking lot

## Common failures

- Believing a confident explanation of a file the AI did not open. Ask for file and line.
- Letting the agent "fix a small thing" during exploration. Stay read-only.
- Treating the AI's "why it was written this way" as fact. It is usually a guess.

## Worked example (workshop repo)

`/understand` on the payment route listed server.js, app.js, routes/payments.js, auth.js and db.js correctly, and in its assumptions flagged the unprotected history route and the unrounded discount. Those became parking-lot items that later playbooks used.
