#!/usr/bin/env bash
# Confirms that prod runs the hono fix for #305 (GHSA-fchq-xxfc-3c5m, fixed in
# 4.13.26) in BOTH containers built from this repository, and that both answer.
#
# The lock files are held at the floor by test/hono-sikkerhet.test.ts; what the
# issue is closed on is what runs: node_modules/hono/package.json inside the
# running bibel-hono and bibel-mcp containers (each image installs from its own
# lock with --frozen-lockfile).
#
# Read-only: it execs `cat` in the running containers and GETs the two health
# checks. It never pulls, restarts or writes. Exit 0 when all is right; exit 1
# naming what is not. Safe to run again.
#
# Run from the root of the bibel repository: `bash prod-tiltak/sjekk-hono-i-prod.sh`.
# A container below the floor means the publish of main did not reach it:
# `bash server/deploy-bibel-hono.sh` from the flogvit.com root, then run this again.
set -euo pipefail

# The same floor as HONO_GULV in test/hono-sikkerhet.test.ts; the test of this
# script is red when the two part.
GULV=4.13.26
VM=flogvit-vm
COMPOSE=/srv/flogvit.com/server

stopp() {
  echo "STOPP: $*" >&2
  exit 1
}

# Same comparison as the lock guard (Bun.semver): a prerelease of the floor is
# below it, and a version that does not parse is never at or above it.
# `sort -V` puts 4.13.26-rc.1 after 4.13.26 and would let it pass.
command -v bun >/dev/null || stopp "bun is needed to compare versions; run from a machine with bun"
over_gulvet() {
  V="$1" G="$GULV" bun -e 'const { V, G } = process.env; process.exit(Bun.semver.satisfies(V, `>=${G}`) ? 0 : 1)'
}

ssh -n "$VM" "grep -E '^BIBEL_(HONO|MCP)_TAG=' $COMPOSE/.env" || stopp "could not read the image tags from $VM:$COMPOSE/.env"

for tjeneste in bibel-hono bibel-mcp; do
  pakke="$(ssh -n "$VM" "cd $COMPOSE && docker compose exec -T $tjeneste cat /app/node_modules/hono/package.json")" \
    || stopp "could not read hono's version in $tjeneste on $VM (is the container running?)"
  versjon="$(sed -n 's/^ *"version": *"\([^"]*\)".*/\1/p' <<<"$pakke" | head -1)"
  [[ -n "$versjon" ]] || stopp "$tjeneste: no version in node_modules/hono/package.json"
  over_gulvet "$versjon" \
    || stopp "$tjeneste runs hono $versjon, below $GULV (GHSA-fchq-xxfc-3c5m). Deploy main: bash server/deploy-bibel-hono.sh"
  echo "OK: $tjeneste runs hono $versjon (floor $GULV)"
done

for url in https://bible.flogvit.com/api/health https://mcp.bible.flogvit.com/healthz; do
  curl -fsS -o /dev/null --max-time 20 "$url" || stopp "$url does not answer 200"
  echo "OK: $url answers 200"
done
