#!/usr/bin/env bash
# Rolls the frozen .no app (branch bibel-no) out to bibel.flogvit.no (#304).
#
# The fix for #97 (1c9006f: /api/verse-refs, which the insight panel posts to)
# sits pushed on origin/bibel-no, but 103 chapter pages on bibel.flogvit.no
# still show `[matt 6,9-13]` in brackets: the route answers 404 in prod.
# `server/deploy-bibel.sh` builds from `$ROOT/bibel` and refuses unless that
# checkout stands on bibel-no, and `$ROOT/bibel` is the work queue's own
# checkout, which stays on main. So this tiltak gives the deploy a root of its
# own instead of switching that checkout:
#
#   $ROOT/bibel       a fresh clone (shared objects) at origin/bibel-no, with
#                     data/bible.db copied in (gitignored, ~170 MB)
#   $ROOT/server      -> ../server     (the publish pulls it right before)
#   $ROOT/free-bible  -> ../free-bible (kvn is staged from it)
#   $ROOT/portal      -> ../portal     (the i18n gate)
#
# deploy-bibel.sh computes ROOT with `cd "$(dirname "$0")/.."`, which keeps the
# symlinked root, so everything it reads and writes lands in the temporary root.
#
# Safe to run again: when prod already answers /api/verse-refs, it exits 0
# without touching anything. Stops at the first doubt, before anything is built.
#
# Run from the root of the bibel repository: `bash prod-tiltak/rull-ut-bibel-no.sh`.
# Undo: the command it prints at the end puts the image that ran before back.
set -euo pipefail

BIBEL="$(cd "$(dirname "$0")/.." && pwd)"
META="$(cd "$BIBEL/.." && pwd)"
# The fix that has to be on origin/bibel-no. Overridable only for the test.
GRUNNLAG="${BIBEL_NO_GRUNNLAG:-1c9006fe3686d5d7319416a7701bf0d8002e8612}"
VM=flogvit-vm
ENV_FIL=/srv/flogvit.com/server/.env

svarer_riktig() {
  curl -fsS --max-time 20 -X POST -H 'Content-Type: application/json' \
    --data '{"refs":["matt 6,9-13"],"bible":"osnb2"}' \
    https://bibel.flogvit.no/api/verse-refs 2>/dev/null | grep -q '"matt 6,9-13"'
}

stopp() {
  echo "STOPP: $*" >&2
  exit 1
}

if svarer_riktig; then
  echo "bibel.flogvit.no answers /api/verse-refs already — ingenting å gjøre."
  exit 0
fi

INGENTING="Nothing is rolled out to bibel.flogvit.no."
[[ -f "$META/server/deploy-bibel.sh" ]] || stopp "$META/server/deploy-bibel.sh is missing. $INGENTING"
[[ -f "$BIBEL/data/bible.db" ]] || stopp "$BIBEL/data/bible.db is missing (the .no app answers 500 without it). $INGENTING"
[[ -f "$META/free-bible/kvn/package.json" ]] || stopp "$META/free-bible/kvn is missing. $INGENTING"
command -v npm >/dev/null || stopp "npm is missing (the deploy's test gate needs bibel-no's node_modules). $INGENTING"

git -C "$BIBEL" fetch -q origin bibel-no
SHA="$(git -C "$BIBEL" rev-parse --verify 'origin/bibel-no^{commit}')"
git -C "$BIBEL" merge-base --is-ancestor "$GRUNNLAG" "$SHA" 2>/dev/null \
  || stopp "origin/bibel-no ($SHA) does not carry $GRUNNLAG. $INGENTING"

# kvn is copied from free-bible's working tree: other sessions' uncommitted work
# there would go to prod with it.
UCOMMITTET="$(git -C "$META/free-bible" status --porcelain --untracked-files=no -- kvn/src kvn/mappings kvn/package.json kvn/tsconfig.json)"
[[ -z "$UCOMMITTET" ]] || stopp "free-bible has uncommitted changes in kvn/:
$UCOMMITTET
$INGENTING"

# The image that runs now is the way back. Without it there is no undo, so no
# rollout. Every build is an immutable tag in the registry (lib-ship.sh), so
# the undo pulls it from there.
FORRIGE="$(ssh -n "$VM" "grep -E '^BIBEL_TAG=' $ENV_FIL | cut -d= -f2-")" \
  || stopp "could not read BIBEL_TAG from $VM:$ENV_FIL. $INGENTING"
[[ -n "$FORRIGE" ]] || stopp "BIBEL_TAG is empty in $VM:$ENV_FIL, so there is no image to roll back to. $INGENTING"
ANGRE="ssh $VM \"sed -i 's|^BIBEL_TAG=.*|BIBEL_TAG=$FORRIGE|' $ENV_FIL && cd /srv/flogvit.com/server && docker compose pull bibel && docker compose up -d bibel\""

ROOT="$(mktemp -d "${TMPDIR:-/tmp}/bibel-no-rot.XXXXXX")"
trap 'rm -rf "$ROOT"' EXIT
ln -s "$META/server" "$ROOT/server"
ln -s "$META/free-bible" "$ROOT/free-bible"
[[ -d "$META/portal" ]] && ln -s "$META/portal" "$ROOT/portal"

git clone -q --shared --no-checkout "$BIBEL" "$ROOT/bibel"
git -C "$ROOT/bibel" checkout -q -B bibel-no "$SHA"
mkdir -p "$ROOT/bibel/data"
cp -c "$BIBEL/data/bible.db" "$ROOT/bibel/data/bible.db" 2>/dev/null \
  || cp "$BIBEL/data/bible.db" "$ROOT/bibel/data/bible.db"

# The test gate (`bun test api`) needs node_modules. `@free-bible/kvn` is a
# `file:kvn-package` link, so its package.json has to be there for npm ci;
# deploy-bibel.sh stages the rest of the package before the gate runs.
mkdir -p "$ROOT/bibel/kvn-package"
cp "$META/free-bible/kvn/package.json" "$ROOT/bibel/kvn-package/package.json"
(cd "$ROOT/bibel" && npm ci --ignore-scripts --no-audit --no-fund)

echo "==> Rolling out bibel-no $SHA to bibel.flogvit.no (image before: $FORRIGE)"
UTRULLING_AV="${UTRULLING_AV:-Dux prod-tiltak, bible.flogvit.com#304}" bash "$ROOT/server/deploy-bibel.sh"

svarer_riktig || stopp "bibel-no $SHA is deployed, but bibel.flogvit.no still does not answer /api/verse-refs. Undo: $ANGRE"
echo "OK: bibel.flogvit.no answers /api/verse-refs (bibel-no $SHA)."
echo "Undo: $ANGRE"
