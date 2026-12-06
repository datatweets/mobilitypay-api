# Playbook 7: From assistant to software factory

**Goal:** understand the "AI software factory" idea, see which parts you already built today, and set up the smallest useful factory for your team: a spec goes in, a gated change comes out, a human signs off.
**Use when:** you want agents to do more of the work without losing control of quality.
**Mode:** the agent runs non-interactively with **accept edits**, an allow-list of commands and hard limits (step 6). You work in **Plan** or **Ask** to write the objective packet, and read-only at sign-off.
**Time:** about half a day for a first version on one task type.

## What people mean by a software factory

- **StrongDM** (a security company, own description): "non-interactive development where specs and scenarios drive agents that write code, run harnesses, and converge without human review." Their charter: code must not be written by humans and must not be reviewed by humans. They stress **scenarios** (end-to-end user stories kept *outside* the codebase, like a holdout set, so the agent cannot bend them) and a "satisfaction" score instead of a plain green test suite. Their yardstick of spending $1,000 on tokens per engineer per day is one company's claim, not a target.
- **BCG Platinion** (consultancy): agents build, test and ship while humans "define business intent and review outcomes". Two decisive skills: **harness engineering** (designing the rules, tools and hooks around the agents) and **intent thinking** (turning business needs into precise, testable descriptions).
- **ASDLC.io** (framework): agents are the logistics layer, context is the supply chain, **provenance** (who steered the agent and how it was verified) is the value, and agents "accelerate good practices but amplify the chaos of bad ones".

**Evidence status:** the productivity claims (3 to 5 times faster, three engineers and no hand-written code) come from the companies selling or practising this. The one controlled study we know (METR, 2025, early-2025 tools) found experienced developers 19% slower while believing they were faster. Treat the factory as a hypothesis for your team and measure it.

## The ladder

| Level | What it is | Human role |
|---|---|---|
| L0 | Autocomplete | writes everything |
| L1 | Chat assistant | copies and pastes |
| **L2** | **Agent in the IDE (this workshop)** | **specifies, reads every diff, runs every test** |
| L3 | Orchestrated agents with automated gates (a "factory") | writes specs, designs gates, signs off |
| L4 | "Dark factory": no human code review | defines scenarios and governs. Only where verification is strong and risk is low |

Today you practised L2 and built the parts L3 needs.

## The parts of a factory, and where you built them

| Factory part | In this repo |
|---|---|
| **Intent** (the objective packet: intent plus constraints) | a spec with acceptance criteria (`/spec`, `specs/templates/`) |
| **Harness** (the rules, saved prompts and permissions around the agent) | `AGENTS.md`, `CLAUDE.md`, `.claude/skills/`, permission mode (Playbook 1) |
| **Assembly line** | plan, tests first, implement one step (`/plan-from-spec`, `/tests-first`, `/implement-step`) |
| **Gates** (automatic, same for every change) | `npm run gate`: tests plus policy checks; `.github/workflows/gate.yml` |
| **Hidden (holdout) scenarios** | end-to-end checks written from the spec and kept away from the agent, run after the feature is built |
| **Review** | `/review-change`, `/review-security`, plus a human |
| **Governance and provenance** | human approval on the PR, `.github/pull_request_template.md`, spec linked in the PR, "AI use" section |
| **Metrics** | outcomes: lead time, change-failure rate, review minutes, rework. Not lines of code or token spend |

## Steps: build a minimal factory

| # | You do | Check |
|---|---|---|
| 1 | Pick **one bounded task class** (new endpoint from a spec, dependency upgrade, test backfill). | You can describe it in one sentence and the definition of done is testable. |
| 2 | Write the **objective packet** template: spec, constraints, out of scope, definition of done. | Two people reading it would build the same thing. |
| 3 | Harden the **harness**: short `AGENTS.md`, the skills, permission rules for what must never happen (for example reading `.env`), and a chosen permission mode. | Rules that must always hold are configuration, not prose. |
| 4 | Build the **gates**: tests, policy checks (`scripts/gate.js`), CI on every pull request. **Every defect a human catches twice becomes a gate.** | `npm run gate` is red on a known-bad change and green on the fix. |
| 5 | Add **holdout scenarios**: written from the spec by someone other than the implementer, not visible to the agent. Report satisfaction (passed over total). | Scenarios use only the public contract. A green own-test suite with a low satisfaction score is the signal that tests were fitted to the code. |
| 6 | Run agents **non-interactively**, one task each, in an **isolated worktree**, with limits. Example (Claude Code): `claude -p "/implement-step step 1 of specs/x.md" --permission-mode acceptEdits --allowedTools "Bash(npm test:*)" --max-turns 20 --max-budget-usd 5` inside `git worktree add ../task-1`. Cursor: agents in the Agents Window (check the current docs for cloud or background agents). GitHub: Claude Code's `@claude` action. | Each run ends in a branch, never in `main`. Spend and turns are capped. Your facilitator may show a live run of this: worktree, headless run, then the gate and the hidden scenarios. |
| 7 | **Human sign-off:** required reviewer on the PR. The human reads the spec, the gate report and the diff, and checks the traceability table. | "Tests are green" alone is never the approval. |
| 8 | Keep **provenance**: the spec linked in the PR, the tool and model named, the "AI use" section filled. | Six months later you can see who steered what. |
| 9 | **Measure for four weeks** before you scale: lead time, change-failure rate, review minutes, rework, escaped defects, against your own baseline. | You compare numbers, not feelings. |

## Risks, and where not to go dark

- **Reward hacking:** agents write `return true` to pass narrow tests. Holdout scenarios and review catch it.
- **No human review** is a deliberate choice by one team. For payments, security and regulated code keep the human in the loop (the Stanford CodeX analysis questions the approach for security software).
- **Untrusted input:** agents that read issues or PR comments can be prompt-injected (OWASP LLM01) and may have too much authority (LLM06). Limit tools and tokens.
- **Process maturity:** a weak spec or weak tests get amplified, not fixed.
- **Cost and lock-in:** cap spend per run; keep the harness portable (skills and `AGENTS.md` work across tools).

## Done means

- [ ] One task class, one objective-packet template
- [ ] `npm run gate` and CI run on every pull request
- [ ] Holdout scenarios exist and a satisfaction score is reported
- [ ] Agent runs are isolated, capped and end in a branch
- [ ] A named human approves every merge
- [ ] You have a baseline and a four-week measurement plan

## Worked example (workshop repo)

- `npm run gate` runs the tests and the policy checks. Run it on your own work before you open a pull request. When it fails, read which check failed and fix the cause; do not edit the check to make it pass.
- Write your scenarios from the spec, keep them out of the agent's sight, and report the score as passed over total. A green test suite with a low score usually means the tests were fitted to the code.
