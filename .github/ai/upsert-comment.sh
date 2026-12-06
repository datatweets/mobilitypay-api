#!/usr/bin/env bash
# Post a pull request comment, or update the one this workflow posted before, so each push
# refreshes the comment instead of adding a new one.
# Usage: upsert-comment.sh [--update-only] <marker> <file>
#   --update-only  change an existing comment, but never add a new one
# Needs GH_TOKEN, GITHUB_REPOSITORY and PR in the environment.
set -euo pipefail
update_only=false
if [ "${1:-}" = "--update-only" ]; then update_only=true; shift; fi
marker="<!-- $1 -->"
body="$(printf '%s\n%s\n' "$marker" "$(cat "$2")")"
id="$(gh api "repos/$GITHUB_REPOSITORY/issues/$PR/comments" --paginate \
  --jq ".[] | select(.body | startswith(\"$marker\")) | .id" | tail -n 1)"
if [ -n "$id" ]; then
  gh api --method PATCH "repos/$GITHUB_REPOSITORY/issues/comments/$id" -f body="$body" > /dev/null
elif [ "$update_only" = false ]; then
  gh api --method POST "repos/$GITHUB_REPOSITORY/issues/$PR/comments" -f body="$body" > /dev/null
fi
