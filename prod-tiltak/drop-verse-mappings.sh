#!/usr/bin/env bash
# Drops the empty table `verse_mappings` from the prod database (#374).
#
# Nothing fills the table: its source, free-bible/generate/mappings, does not
# exist. The code stopped reading it in the same change as this script.
#
# Not in ensureSchema() with the other removed tables: a deploy migrates first
# and replaces the containers after, and the MCP server that is still running
# answers 503 on /healthz when a table in its CONTENT_TABLES is missing. So the
# drop waits until both containers run code without the table.
#
# Safe to run again: exits 0 when the table is gone. Stops without writing when
# a running container still reads the table or cannot be asked, or when the
# table has rows.
#
# Run from the root of the bibel repository: `bash prod-tiltak/drop-verse-mappings.sh`.
# Rolling back to an image from before #374: run `bun scripts/init-db.ts` in the
# old bibel-hono image. That makes the table again, empty as it was. The MCP
# user's old grant on it is left for that case; without the table it opens nothing.
set -euo pipefail

VM=flogvit-vm

stopp() {
  echo "STOPP: $*" >&2
  exit 1
}

for container in server-bibel-hono-1 server-bibel-mcp-1; do
  # The count, not the exit code: docker exits 1 for a container that is not
  # there, and so does a grep without a match.
  count="$(ssh -n "$VM" "docker exec $container grep -c \"'verse_mappings'\" src/lib/content-sources.ts")" || true
  case "$count" in
    0) ;;
    [1-9]*) stopp "$container still reads verse_mappings. Deploy main first: bash server/deploy-bibel-hono.sh. Nothing is dropped." ;;
    *) stopp "could not ask $container which tables it reads. Nothing is dropped." ;;
  esac
done

ssh "$VM" "docker exec -i server-bibel-hono-1 bun run -" <<'EOF'
import { DB_NAME, getSql } from './src/lib/db.ts';
const sql = getSql();
const exists = async () =>
  (await sql`SELECT 1 FROM information_schema.tables WHERE table_schema = ${DB_NAME} AND table_name = 'verse_mappings'`).length > 0;
if (!(await exists())) {
  console.log('verse_mappings is gone already: nothing to do.');
  process.exit(0);
}
const [{ n }] = await sql`SELECT COUNT(*) AS n FROM verse_mappings`;
if (Number(n) > 0) {
  console.error(`STOPP: verse_mappings has ${n} rows, and it was empty when #374 was written. Nothing is dropped.`);
  process.exit(1);
}
await sql.unsafe('DROP TABLE verse_mappings').simple();
if (await exists()) {
  console.error('STOPP: verse_mappings is still there after the drop.');
  process.exit(1);
}
console.log('OK: dropped verse_mappings (0 rows).');
process.exit(0);
EOF

curl -fsS -o /dev/null --max-time 20 https://mcp.bible.flogvit.com/healthz \
  || stopp "https://mcp.bible.flogvit.com/healthz does not answer 200 after the drop."
