# Engineering verification checklist (tick before you merge)

- [ ] I ran the tests myself, not just the AI
- [ ] I read the whole diff, including test changes
- [ ] No existing test was weakened or deleted without a reason
- [ ] Every acceptance criterion has a test; every new test traces to a criterion
- [ ] New behavior has tests, including failure cases
- [ ] No SQL built from strings; inputs validated against an allow-list or limits
- [ ] Every route that touches user data checks ownership
- [ ] No secrets, personal data or debug code added (search for `#region agent log`, `console.log`)
- [ ] Money and other precision-sensitive values handled as integers
- [ ] No new dependency, or it was agreed
- [ ] Out-of-scope findings are on a parking lot or in tickets, not in this change
- [ ] Every "unknown" in the PR text was replaced with the truth
- [ ] I can explain the change to a teammate
