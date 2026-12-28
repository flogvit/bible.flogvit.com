// The packs are published so that an app always finds what the list names (#406):
// the list last, nothing written twice, and the files of the list before left.

import { afterAll, beforeEach, expect, test } from 'bun:test';
import { createHash } from 'node:crypto';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { startServer } from './test-server.ts';

const PREFIX = '/flogvit-media/system/bible-packs/';
const files = new Map<string, string>();
let log: string[] = [];
/** A bucket, and the public address in front of it. */
const server = startServer({
  async fetch(request) {
    const url = new URL(request.url);
    const path = decodeURIComponent(url.pathname);
    if (path.startsWith('/public/')) {
      const file = files.get(path.slice('/public/'.length));
      return file === undefined ? new Response('', { status: 404 }) : new Response(file);
    }
    if (url.searchParams.has('list-type')) {
      const keys = [...files.keys()].map((k) => `<Contents><Key>system/bible-packs/${k}</Key></Contents>`).join('');
      return new Response(`<?xml version="1.0"?><ListBucketResult><IsTruncated>false</IsTruncated>${keys}</ListBucketResult>`, { headers: { 'content-type': 'application/xml' } });
    }
    const key = path.slice(PREFIX.length);
    if (request.method === 'PUT') { files.set(key, await request.text()); log.push(`+${key}`); return new Response('', { headers: { etag: '"x"' } }); }
    if (request.method === 'DELETE') { files.delete(key); log.push(`-${key}`); return new Response(null, { status: 204 }); }
    const file = files.get(key);
    return file === undefined ? new Response('', { status: 404 }) : new Response(file);
  },
});
const dir = mkdtempSync(join(tmpdir(), 'publish-'));
afterAll(() => { server.stop(true); rmSync(dir, { recursive: true, force: true }); });
beforeEach(() => { files.clear(); log = []; });

const list = (...paths: string[]) => JSON.stringify({
  format: 1, languages: {},
  packs: [{ id: 'bible/x', kind: 'bible', language: 'nb', parts: paths.map((path) => ({ version: path, path, bytes: path.length, size: 1, sha256: createHash('sha256').update(path).digest('hex'), counts: {} })) }],
});

async function publish(paths: string[], ...args: string[]) {
  for (const path of paths) await Bun.write(join(dir, path), path);
  await Bun.write(join(dir, 'index.json'), list(...paths));
  log = [];
  return start(...args);
}

async function start(...args: string[]) {
  const run = Bun.spawn(['bun', 'scripts/publish-packs.ts', '--from', dir, ...args], {
    cwd: join(import.meta.dir, '..'), stdout: 'pipe', stderr: 'pipe',
    env: { ...process.env, S3_ENDPOINT: server.url.origin, PACKS_PUBLIC: `${server.url.origin}/public/`, S3_ACCESS_KEY: 'x', S3_SECRET_KEY: 'x' },
  });
  return { code: await run.exited, error: await new Response(run.stderr).text() };
}

test('the list is written last, and nothing twice', async () => {
  expect(await publish(['a-1', 'b-1'])).toEqual({ code: 0, error: '' });
  expect(log.toSorted()).toEqual(['+a-1', '+b-1', '+index.json']);
  expect(log.at(-1)).toBe('+index.json');
  await publish(['a-1', 'b-1']);
  expect(log).toEqual([]);
});

test('the files of the list before are left until the next time', async () => {
  await publish(['a-1', 'b-1']);
  await publish(['a-2', 'b-1']);
  expect(log).toEqual(['+a-2', '+index.json']);
  await publish(['a-3', 'b-1']);
  expect(log).toEqual(['+a-3', '+index.json', '-a-1']);
  expect([...files.keys()].toSorted()).toEqual(['a-2', 'a-3', 'b-1', 'index.json']);
});

test('a dry run changes nothing, and a damaged file stops before the list', async () => {
  expect((await publish(['a-1'], '--dry-run')).code).toBe(0);
  expect(files.size).toBe(0);
  await Bun.write(join(dir, 'index.json'), list('a-1'));
  await Bun.write(join(dir, 'a-1'), 'other');
  const run = await start();
  expect(run.error).toContain('a-1 is not what the list says');
  expect(run.code).not.toBe(0);
  expect(files.has('index.json')).toBe(false);
});
