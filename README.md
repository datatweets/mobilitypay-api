# MobilityPay API: workshop practice repository

A small, synthetic digital mobility and payments API used in the **AI for Software Engineering & Quality** workshop. It contains **no real data**. The code is intentionally simple: the workshop teaches AI-assisted engineering, not Node.js.

**Workshop materials** (workbook, walkthrough, prompt templates, playbooks, checklist and fallback diffs): [datatweets/ai-for-software-engineering-quality](https://github.com/datatweets/ai-for-software-engineering-quality)

## Quick start

Requires Node.js 20 or newer and Git.

```bash
git clone https://github.com/datatweets/mobilitypay-api.git
cd mobilitypay-api
npm install
npm test        # 25 tests should pass on main
npm start       # http://localhost:3000
```

## Save points (git tags)

The workshop moves through these tags. Work on your own local branches; you never need to push.

| Tag | State | Tests | Used in |
|---|---|:-:|---|
| `start` | Starting code (same commit as `main`) | 25 | Modules 1 to 3 |
| `m3-spec` | Agreed refund spec added (`specs/refund-spec.md`) | 25 | Module 4 |
| `m4-feature` | Refund feature complete | 37 | Module 5 |
| `m5-bugfix` | Rounding bug fixed | 40 | Module 6 |
| `m6-refactor` | Payment logic restructured | 47 | Module 7 |
| `m7-security` | Security issues fixed | 52 | Reference end state |

```bash
git checkout -b my-refund-feature m3-spec   # start a branch from a save point
git diff m3-spec m4-feature                  # compare with a reference solution
```

## Endpoints

All wallet endpoints identify the caller with an `x-user-id` header (simplified auth for the workshop).

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Liveness check |
| GET | `/wallets/:id` | Wallet balance |
| POST | `/wallets/:id/topup` | Add funds `{ "amount_cents": 2500 }` |
| POST | `/wallets/:id/payments` | Pay a merchant `{ "amount_cents": 1200, "merchant": "Station Alpha" }` |
| GET | `/wallets/:id/transactions` | History; optional `?type=` and `?merchant=` |

Seed users: 1 = Aisha (gold tier, wallet 1), 2 = Ben (silver, wallet 2), 3 = Chen (no tier, wallet 3).

## Try it

```bash
curl -s localhost:3000/wallets/1 -H 'x-user-id: 1'
curl -s -X POST localhost:3000/wallets/3/topup -H 'x-user-id: 3' -H 'content-type: application/json' -d '{"amount_cents":2500}'
```

## AI-assisted engineering kit

This repo doubles as a boilerplate. Copy `AGENTS.md`, `CLAUDE.md`, `.cursor/rules/`, `.claude/skills/`, `specs/templates/`, `docs/` and `.github/pull_request_template.md` into your own project. Start with `docs/playbooks/00-principles.md`. Type `/` in Cursor or Claude Code to use the 12 skills.

## Layout

```
src/app.js              Express app factory
src/auth.js             requireWalletOwner middleware
src/db.js, seed.js      SQLite schema and synthetic seed data
src/routes/             wallets, payments, transactions
tests/                  Jest + Supertest
scripts/gate.js         Quality gate (npm run gate)
specs/templates/        Feature spec, bug report and refactor brief templates
docs/playbooks/         Step-by-step guides; docs/checklists/ has the verification checklist
AGENTS.md               Instructions for AI agents (Cursor, Codex and others)
CLAUDE.md               Imports AGENTS.md for Claude Code
.cursor/rules/          Cursor project rules
.claude/skills/         12 reusable prompts, available as /commands
```

## Quality gate

`npm run gate` runs the tests plus policy checks (no SQL built from strings, ownership check on wallet routes, no debug leftovers). It fails on tags before `m7-security` because it finds the workshop's seeded defects. CI runs it on every pull request (`.github/workflows/gate.yml`).
