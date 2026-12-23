#!/usr/bin/env bash
# precheck.sh — establish baseline state before changes.
#
# Runs lint + unit tests for every subproject before a file-modifying tool
# (Edit, Write, MultiEdit, NotebookEdit) runs, so we always know the state
# at the start. Exits non-zero on failure, which blocks the change until the
# baseline is green.
set -uo pipefail

HOOK_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT="$(cd "$HOOK_DIR/../.." && pwd)"

fail=0
for dir in "$ROOT"/*/; do
  [ -f "$dir/package.json" ] || continue
  name="$(basename "$dir")"
  echo "==> precheck [$name]: lint + unit tests"
  (cd "$dir" && bun run lint && bun run test) || fail=1
done

if [ "$fail" -ne 0 ]; then
  echo "!! precheck: baseline has failures — fix before making changes" >&2
fi
exit "$fail"
