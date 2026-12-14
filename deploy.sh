#!/usr/bin/env bash
# Thin wrapper: the deploy logic lives in scripts/deploy.mjs (AGENTS.md, Deployment).
set -euo pipefail
cd "$(dirname "$0")"

if command -v bun >/dev/null 2>&1; then
  exec bun scripts/deploy.mjs "$@"
fi

exec node scripts/deploy.mjs "$@"
