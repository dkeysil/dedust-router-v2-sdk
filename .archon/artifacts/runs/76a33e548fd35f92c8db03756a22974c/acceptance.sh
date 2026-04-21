#!/usr/bin/env bash
set -euo pipefail

README="README.md"

# File must exist
test -f "$README"

# Last line must be the exact expected timestamp line
last_line=$(tail -n 1 "$README")
expected="Last updated: 2026-04-21 (Darth v0.2.1 + worktree-clean fix smoke test)"
test "$last_line" = "$expected"

# Original content must still be present (spot-check first heading and a mid-file line)
grep -q '^# DeDust Router v2 SDK' "$README"
grep -q 'Documentation: \[API Documentation\]' "$README"

echo "DARTEST-3 acceptance: PASS"
