# AGENTS.md: MobilityPay API (workshop repo)

Synthetic Node.js payments API. Do not add real personal data, secrets or real merchant names.

## Commands
- Install: `npm install`
- Test: `npm test` (Jest + Supertest, in-memory SQLite)
- Run: `npm start` (port 3000)
- Gate: `npm run gate` (tests plus policy checks; `BASE=<git ref>` also warns about edited tests)

## Conventions
- CommonJS modules, Express routers in `src/routes/`.
- Money is always **integer cents**. Never store or return fractional cents.
- All SQL uses bound parameters (`?`). Never build SQL by string concatenation.
- Every route that touches a wallet uses `requireWalletOwner` from `src/auth.js`.
- Error responses are `{ "error": "<snake_case_code>" }` with the right HTTP status.

## Working rules for AI agents
- Read the relevant files before editing; keep changes small and in scope.
- Run `npm test` after every change and report the result honestly.
- Do not edit existing tests to make them pass; add new tests for new behavior.
- Do not add dependencies without asking.

## Code Review Rules
- Flag SQL built from user input, missing ownership checks, and fractional-cent money values.
- Flag behavior changes that lack a test.

## Workflow
- Specs live in `specs/`; templates in `specs/templates/`. A feature starts with a spec, then tests, then code.
- Step-by-step guides are in `docs/playbooks/`; reusable prompts are skills in `.claude/skills/` (type `/`).
- Keep out-of-scope findings on a parking-lot list; do not fix them in the current change.

## Automation (save point m9-pipeline)
- Hooks in `.claude/settings.json` block edits to existing tests and to secret files, check syntax after each edit, and keep you working while `npm run gate` fails. Work with them; never edit or disable them.
- CI in `.github/workflows/` runs the gate, an AI review and a PR quality check on every pull request, and writes release notes for `v*` tags. The prompts are in `.github/ai/`.
