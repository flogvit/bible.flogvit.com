#!/usr/bin/env bash
# Rolls the frozen .no app (branch bibel-no) out to bibel.flogvit.no (#304).
#
# A fix for the .no app is merged to bibel-no, never to main, and the publish of
# main does not reach it. `server/deploy-bibel.sh` builds from `$ROOT/bibel` and
# refuses unless that checkout stands on bibel-no, and the checkouts beside
# server/ stay on main. So this tiltak gives the deploy a root of its own
# instead of switching one of them:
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
# Safe to run again: when prod already answers right (svarer_riktig), it exits 0
# without touching anything. Stops at the first doubt, before anything is built.
#
# The next fix: set GRUNNLAG to its commit on bibel-no, and let svarer_riktig
# ask for what it mends. The work queue runs the script again when it changes.
#
# Run from the root of the bibel repository: `bash prod-tiltak/rull-ut-bibel-no.sh`.
# Undo: the command it prints at the end puts the image that ran before back.
set -euo pipefail

BIBEL="$(cd "$(dirname "$0")/.." && pwd)"
META="$(cd "$BIBEL/.." && pwd)"
# The fix that has to be on origin/bibel-no. Overridable only for the test.
GRUNNLAG="${BIBEL_NO_GRUNNLAG:-2582e7715835403bd35df478b6a1c66f35f57ef7}"
# bible.db is gitignored, and not every checkout has it: flogvit.com/bibel does.
DB="$BIBEL/data/bible.db"
[[ -f "$DB" ]] || DB="$META/bibel/data/bible.db"
VM=flogvit-vm
ENV_FIL=/srv/flogvit.com/server/.env

# Prints what prod answers. 0: it answered 200. 1: it answered something else.
# 2: no answer came through, so nothing is known about prod.
#
# Never `--retry` here (#377): with it, curl 8.14.1 (macOS) exits 0 on a 404 in
# spite of `-f`, and three dead relations passed for a right answer. So the
# status is read, and what may pass (no answer, 408, 429, 5xx) is tried again
# by the loop, over ten seconds.
hent() {
  local forsok svar utfall
  for forsok in 1 2 3 4 5; do
    if svar="$(curl -s --max-time 20 -w '\n%{http_code}' -A 'FLOGVIT-vakt/1' "$@" 2>/dev/null)"; then
      case "${svar##*$'\n'}" in
        200) printf '%s\n' "${svar%$'\n'*}"; return 0 ;;
        408|429|5??) utfall=1 ;;
        *) return 1 ;;
      esac
    else
      utfall=2
    fi
    [[ $forsok == 5 ]] || sleep "$forsok"
  done
  return "$utfall"
}

# 0: prod answers right. 1: it does not. 2: no answer (see hent).
svarer_riktig() {
  local svar ids id
  # #97: the insight panel gets the verses it asks for.
  svar="$(hent -X POST -H 'Content-Type: application/json' \
    --data '{"refs":["matt 6,9-13"],"bible":"osnb2"}' \
    https://bibel.flogvit.no/api/verse-refs)" || return
  [[ "$svar" == *'"matt 6,9-13"'* ]] || return 1
  # #151: every relation a person has answers. arkelaus had three that did not.
  svar="$(hent https://bibel.flogvit.no/api/persons/arkelaus)" || return
  ids="$(jq -r '[.family[], .relatedPersons] | flatten[] | strings | @uri' <<<"$svar" 2>/dev/null)" || return 1
  [[ -n "$ids" ]] || return 1
  for id in $ids; do
    hent "https://bibel.flogvit.no/api/persons/$id" >/dev/null || return
  done
}

stopp() {
  echo "STOPP: $*" >&2
  exit 1
}

INGENTING="Nothing is rolled out to bibel.flogvit.no."
command -v jq >/dev/null || stopp "jq is missing (the check of prod's answers needs it). $INGENTING"

UTFALL=0
svarer_riktig || UTFALL=$?
case "$UTFALL" in
  0) echo "bibel.flogvit.no answers right already — ingenting å gjøre."; exit 0 ;;
  1) ;;
  *) stopp "bibel.flogvit.no gave no answer, so it is not known whether it needs the rollout. $INGENTING" ;;
esac

[[ -f "$META/server/deploy-bibel.sh" ]] || stopp "$META/server/deploy-bibel.sh is missing. $INGENTING"
[[ -f "$DB" ]] || stopp "$DB is missing (the .no app answers 500 without it). $INGENTING"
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
# The deploy fetches bibel-no from origin before it builds. After a local clone
# that is $BIBEL, which need not have the branch, so point it at GitHub (#378).
git -C "$ROOT/bibel" remote set-url origin "$(git -C "$BIBEL" remote get-url origin)"
git -C "$ROOT/bibel" checkout -q -B bibel-no "$SHA"
mkdir -p "$ROOT/bibel/data"
cp -c "$DB" "$ROOT/bibel/data/bible.db" 2>/dev/null \
  || cp "$DB" "$ROOT/bibel/data/bible.db"

# The test gate (`bun test api`) needs node_modules. `@free-bible/kvn` is a
# `file:kvn-package` link, so its package.json has to be there for npm ci;
# deploy-bibel.sh stages the rest of the package before the gate runs.
mkdir -p "$ROOT/bibel/kvn-package"
cp "$META/free-bible/kvn/package.json" "$ROOT/bibel/kvn-package/package.json"
(cd "$ROOT/bibel" && npm ci --ignore-scripts --no-audit --no-fund)

echo "==> Rolling out bibel-no $SHA to bibel.flogvit.no (image before: $FORRIGE)"
UTRULLING_AV="${UTRULLING_AV:-Dux prod-tiltak, bible.flogvit.com#151}" bash "$ROOT/server/deploy-bibel.sh"

UTFALL=0
svarer_riktig || UTFALL=$?
case "$UTFALL" in
  0) ;;
  1) stopp "bibel-no $SHA is deployed, but bibel.flogvit.no still does not answer right (svarer_riktig). Undo: $ANGRE" ;;
  *) stopp "bibel-no $SHA is deployed, but bibel.flogvit.no gave no answer, so it is not checked. Undo: $ANGRE" ;;
esac
echo "OK: bibel.flogvit.no answers right (bibel-no $SHA)."
echo "Undo: $ANGRE"
