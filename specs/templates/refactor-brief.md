# Refactor brief: <target>

(Template. Used with `/characterize` and `/refactor-steps`.)

## Why
What is hard today (readability, testing, duplication)? What gets easier afterwards?

## Target and boundary
Which file or function, and what is explicitly NOT changing (routes, error codes, JSON shape, database effects).

## Safety net
Which behaviors are covered by tests today? Which characterization tests will you add first?

## Steps (small, each leaves the suite green)
1.
2.
3.

## Done means
- [ ] Every existing test passes unchanged
- [ ] Old and new behavior compared side by side on the same inputs: identical
- [ ] The diff can be reviewed in about 10 minutes
- [ ] Bugs you noticed are on a parking-lot list, not in this change
