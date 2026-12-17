#!/usr/bin/env bash
# SKILL.md lives at the repo root so the repo can be cloned straight into a
# skills directory. Plugin installs read skills/<name>/SKILL.md. The two must
# be identical; this syncs them, or with --check fails if they have drifted.
set -euo pipefail
cd "$(dirname "$0")/.."

SRC=SKILL.md
DEST=skills/unhappy-path/SKILL.md

if [ "${1:-}" = "--check" ]; then
  if ! diff -q "$SRC" "$DEST" >/dev/null 2>&1; then
    echo "error: $DEST is out of sync with $SRC — run scripts/sync-skill.sh" >&2
    diff "$SRC" "$DEST" || true
    exit 1
  fi
  echo "in sync"
else
  mkdir -p "$(dirname "$DEST")"
  cp "$SRC" "$DEST"
  echo "synced $SRC -> $DEST"
fi
