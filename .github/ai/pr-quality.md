Check this pull request to the MobilityPay API against the team's pull request rules. Stdin holds the title, the description, the diff stat and the diff.

Judge each check as pass or fail, with a one-line reason:
1. description: the Why, What changed, Risks and How it was tested sections are filled in with real content, not left as template comments.
2. ai_use: the AI use section says which tools were used and what the author checked.
3. tests: every change in behavior under src/ comes with new or updated tests under tests/.
4. existing_tests: no existing test is weakened or deleted without a reason given in the description.
5. size: fewer than 400 changed lines, so a reviewer can read it in one sitting.
6. secrets: no keys, passwords, tokens or personal data in the diff.

The verdict is FAIL if any check fails, otherwise PASS. The summary is one sentence for the author on what to do next. Judge only what you can see; do not edit anything.
