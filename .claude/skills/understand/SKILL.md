---
name: understand
description: "Explain unfamiliar code or trace a request through the codebase, read-only, with file and line evidence. Use before changing code you do not know."
disable-model-invocation: true
---
# Understand (read-only)

Task: the text the user typed after the command (a file, function or entry point such as `POST /wallets/:id/payments`). If it is empty, ask what to explain.

Do not edit any file or run anything that changes state.

1. Explain what it does in plain language: inputs, outputs, side effects.
2. Trace the path step by step from the entry point to the database. Cite file and function (with line numbers) for every step. List every table read or written.
3. List the files, tests and callers that depend on it.
4. Say what looks surprising or risky and why it may have been written that way. Mark each "why" as fact (visible in code) or guess.
5. End with two lists: "Assumptions I made" and "What I did not look at".

Finish with a short "Verify" list: the 2 claims the human should check by opening the cited lines.
