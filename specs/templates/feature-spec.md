# Spec: <feature name>

(Template. Copy to `specs/<name>.md`. Used by the `/spec` skill.)

Status: draft  |  Owner: <you>  |  Date: <today>

A good spec is short, testable and says what, not how. If a sentence cannot become a test, rewrite it.

## 1. Goal (2 sentences)
Who benefits and what changes for them? Why now?

## 2. API contract
Route, auth, headers, request body, success response, error responses (status + code).

## 3. Acceptance criteria
One line each, numbered AC-1, AC-2, ... Use: **Given** a state, **when** an action, **then** an observable result.
Each criterion must be checkable by one automated test.

## 4. Edge cases and errors
Bad input, repeated requests, limits, who is not allowed, partial failure.

## 5. Out of scope
What you are deliberately NOT building today. Be explicit; the agent will otherwise guess.

## 6. Open questions
Anything you could not decide. Resolve or park them before you plan.
