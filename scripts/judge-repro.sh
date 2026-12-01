#!/usr/bin/env bash
# judge-repro.sh — reproduce every Gogo Leash claim in ONE command.
# For a judge (or anyone) with a fresh clone: installs deps, runs the full
# test suites + the red-team, then reads the LIVE vault and the LIVE Pages.
# Read-only: nothing here spends, signs, or writes on chain.
# Usage: bash scripts/judge-repro.sh
set -euo pipefail
cd "$(dirname "$0")/.."
export PATH="$HOME/.foundry/bin:$PATH"

say() { printf '\n=== %s ===\n' "$1"; }

say "1/4 deps (npm install; skips if node_modules exists)"
if [ ! -d node_modules ]; then npm install; else echo "node_modules present"; fi

say "2/4 tests (37 Node + 31 Forge)"
npm test

say "3/4 red-team (11 cases, local + live precompile calls)"
node scripts/redteam.mjs

say "4/4 live state (vault v2 on diana testnet + deployed Pages)"
node agent/vault.mjs status
node scripts/live-checks.mjs

say "DONE — every number above was just re-proven from this clone"
