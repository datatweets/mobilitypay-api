---
name: review-security
description: "Read-only security review of a file or diff against OWASP Top 10 (2025) themes: injection, access control, input validation, error handling, data exposure, with proof for each finding."
disable-model-invocation: true
---
# Security review (read-only)

Task: the file or diff the user typed after the command. If empty, review the changes on this branch against main.

Do not edit any file. Check, with `file:line` evidence:
1. **Injection (A05):** SQL or commands built from user input instead of bound parameters
2. **Broken access control (A01):** does every route verify the caller owns the resource (`requireWalletOwner`)? Can one response reveal another user's data?
3. **Input validation:** filters and bodies validated with an allow-list or limits
4. **Errors (A02/A10):** do errors leak details or swallow failures?
5. **Secrets and personal data:** none in code or logs

For each finding: severity, `file:line`, reason, and a request or test that proves it. Keep separate root causes separate (a missing ownership check is not the same problem as string-built SQL). Mark unverified claims.
Finish with "Verify": the proof commands the human should run first.
