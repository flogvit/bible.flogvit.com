// Puts the content packs of the native apps where the apps fetch them (#406):
// the bucket flogvit-media under system/bible-packs/, served as
// https://media.flogvit.com/bible-packs/.
//
//   bun scripts/publish-packs.ts --from <dir>             the folder build-packs.ts wrote
//   bun scripts/publish-packs.ts --from <dir> --dry-run   say what would change, change nothing
//
// The parts first and `index.json` last: whoever reads the list finds every file
// it names. A part has its version in its name and is never written twice. An app
// may be fetching from the list that was there before, so its parts are left
// until the next time; older ones are removed.
//
// The bucket key: S3_ACCESS_KEY and S3_SECRET_KEY, else the Scaleway key in
// ~/.config/scw/config.yaml, as the site's other uploads.

import { createHash } from 'node:crypto';
import { homedir } from 'node:os';
import { join } from 'node:path';
import { parseArgs } from 'node:util';
import { PACK_FORMAT, type PackIndex } from '../src/lib/packs.ts';

const BUCKET = 'flogvit-media';
const PREFIX = 'system/bible-packs/';
const ENDPOINT = process.env.S3_ENDPOINT || 'https://s3.fr-par.scw.cloud';
/** Read as an app does, without a key. */
const PUBLIC = process.env.PACKS_PUBLIC || 'https://media.flogvit.com/bible-packs/';

const { values } = parseArgs({ options: { from: { type: 'string' }, 'dry-run': { type: 'boolean' } } });
if (!values.from) throw new Error('--from <dir> is missing');
const from = values.from;
const dryRun = values['dry-run'] ?? false;

async function key(): Promise<{ accessKeyId: string; secretAccessKey: string }> {
  const { S3_ACCESS_KEY, S3_SECRET_KEY } = process.env;
  if (S3_ACCESS_KEY && S3_SECRET_KEY) return { accessKeyId: S3_ACCESS_KEY, secretAccessKey: S3_SECRET_KEY };
  const file = Bun.file(join(homedir(), '.config/scw/config.yaml'));
  const own = (await file.exists()) ? (Bun.YAML.parse(await file.text()) as { access_key?: string; secret_key?: string }) : {};
  if (!own.access_key || !own.secret_key) throw new Error('no bucket key: set S3_ACCESS_KEY and S3_SECRET_KEY, or log in with scw');
  return { accessKeyId: own.access_key, secretAccessKey: own.secret_key };
}

const client = new Bun.S3Client({ endpoint: ENDPOINT, region: 'fr-par', bucket: BUCKET, ...(await key()) });
const parts = (index: PackIndex) => index.packs.flatMap((pack) => pack.parts);
const sha = (data: Uint8Array) => createHash('sha256').update(data).digest('hex');

const text = await Bun.file(join(from, 'index.json')).text();
const index = JSON.parse(text) as PackIndex;
if (index.format !== PACK_FORMAT || !index.packs.length) throw new Error(`${from}/index.json is not a list of format ${PACK_FORMAT}`);

const there = new Set<string>();
for (let after: string | undefined; ; ) {
  const page = await client.list({ prefix: PREFIX, startAfter: after });
  for (const { key } of page.contents ?? []) there.add(key.slice(PREFIX.length));
  after = page.contents?.at(-1)?.key;
  if (!page.isTruncated || !after) break;
}
const before = there.has('index.json') ? await client.file(`${PREFIX}index.json`).text() : null;

const missing = parts(index).filter((part) => !there.has(part.path));
console.log(`${missing.length} of ${parts(index).length} files to upload, ${(missing.reduce((sum, part) => sum + part.bytes, 0) / 1e6).toFixed(1)} MB`);
const queue = [...missing];
if (!dryRun) {
  await Promise.all(Array.from({ length: 6 }, async () => {
    for (let part = queue.shift(); part; part = queue.shift()) {
      const data = await Bun.file(join(from, part.path)).bytes();
      if (sha(data) !== part.sha256) throw new Error(`${part.path} is not what the list says`);
      await client.write(PREFIX + part.path, data, { type: 'application/gzip', acl: 'public-read' });
    }
  }));
  if (before !== text) await client.write(`${PREFIX}index.json`, text, { type: 'application/json', acl: 'public-read' });
}

const named = new Set(['index.json', ...parts(index).map((part) => part.path), ...(before ? parts(JSON.parse(before) as PackIndex).map((part) => part.path) : [])]);
const old = [...there].filter((path) => !named.has(path));
if (!dryRun) for (const path of old) await client.delete(PREFIX + path);
console.log(`${old.length} old files ${dryRun ? 'to remove' : 'removed'}`);

// An upload can succeed and not be readable without the key.
if (!dryRun) {
  const get = async (path: string) => {
    const answer = await fetch(PUBLIC + path, { headers: { 'user-agent': 'FLOGVIT-packs/1' }, cache: 'no-store' });
    if (!answer.ok) throw new Error(`${PUBLIC}${path} answers ${answer.status}`);
    return answer.bytes();
  };
  if (new TextDecoder().decode(await get('index.json')) !== text) throw new Error(`${PUBLIC}index.json is not the list that was uploaded`);
  const smallest = parts(index).reduce((a, b) => (b.bytes < a.bytes ? b : a));
  if (sha(await get(smallest.path)) !== smallest.sha256) throw new Error(`${PUBLIC}${smallest.path} is not what the list says`);
  console.log(`read back from ${PUBLIC}`);
}
