// The readers' own pictures (#581): the room is asked for before the file is written and given back after
// it is gone, and what is taken away or belongs to a deleted account does not stay. konto and the bucket
// are stand-ins here; the browser part uses a folder, as in development.

import { afterAll, beforeAll, describe, expect, setDefaultTimeout, test } from 'bun:test';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { kontoUser } from './mock-konto.ts';
import { startServer } from './test-server.ts';
import { testUserId } from './test-users.ts';
import { Chrome } from './chrome-cdp.ts';
import { createApp } from '../src/app.ts';
import { getSql } from '../src/lib/db.ts';
import { TABLES } from '../src/lib/schema.ts';
import { initBooks } from '../src/lib/bible.ts';
import { pictureType, tidyPictures } from '../src/lib/pictures.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);
const ME = testUserId(40);
const OTHER = testUserId(41);
const KEYS = ['ACCOUNT_API_URL', 'STORAGE_SECRET', 'S3_BUCKET', 'S3_ENDPOINT', 'S3_ACCESS_KEY', 'S3_SECRET_KEY', 'PICTURES_DIR'];
const before = KEYS.map((k) => [k, process.env[k]] as const);

/** One pixel. */
const PNG = Uint8Array.from(Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64'));

/** What happened, in order: the room and the files. */
let log: string[] = [];
const files = new Map<string, number>();
let quota = 1000;
let kontoAnswers = true;
let deletions: { seq: number; uid: number }[] = [];
let konto: ReturnType<typeof Bun.serve>;
let bucket: ReturnType<typeof Bun.serve>;
const app = createApp();

const useBucket = () => {
  Object.assign(process.env, { S3_BUCKET: 'test', S3_ENDPOINT: bucket.url.origin, S3_ACCESS_KEY: 'a', S3_SECRET_KEY: 'b' });
  delete process.env.PICTURES_DIR;
};

beforeAll(async () => {
  await getSql().unsafe(TABLES.find((t) => t.includes('EXISTS user_pictures'))!);
  await initBooks();
  konto = startServer({
    async fetch(req: Request) {
      const url = new URL(req.url);
      if (url.pathname === '/api/auth/session') {
        const cookie = req.headers.get('cookie') ?? '';
        if (cookie.includes('fv-session=me')) return kontoUser({ id: ME, plus: true });
        if (cookie.includes('fv-session=other')) return kontoUser({ id: OTHER, plus: true });
        return cookie.includes('fv-session=free') ? kontoUser({ id: OTHER, plus: false }) : Response.json({ user: null });
      }
      if (req.headers.get('authorization') !== 'Bearer secret') return new Response(null, { status: 401 });
      if (!kontoAnswers) return new Response(null, { status: 400 });
      if (url.pathname === '/api/account/deletions') {
        const page = deletions.filter((d) => d.seq > Number(url.searchParams.get('after')));
        return Response.json({ deletions: page, latestSeq: deletions.at(-1)?.seq ?? 0 });
      }
      if (url.pathname === '/api/storage/usage') return Response.json({ usedBytes: 7, quotaBytes: quota });
      const body = (await req.json()) as { uid: number; key: string; bytes: number; keys: string[] };
      if (url.pathname === '/api/storage/release') {
        log.push(`release ${body.keys.length}`);
        return Response.json({ ok: true });
      }
      log.push(`reserve ${body.bytes}`);
      return body.bytes > quota ? Response.json({ error: 'quota_exceeded' }, { status: 413 }) : Response.json({ ok: true });
    },
  });
  bucket = startServer({
    async fetch(req: Request) {
      const key = new URL(req.url).pathname;
      if (req.method === 'PUT') files.set(key, (await req.arrayBuffer()).byteLength);
      if (req.method === 'DELETE') files.delete(key);
      log.push(`${req.method} file`);
      return new Response(null, { status: req.method === 'DELETE' ? 204 : 200, headers: { etag: '"x"' } });
    },
  });
  process.env.ACCOUNT_API_URL = konto.url.origin;
  process.env.STORAGE_SECRET = 'secret';
  useBucket();
}, 60_000);
afterAll(async () => {
  await getSql()`DELETE FROM user_pictures WHERE user_id IN (${ME}, ${OTHER})`;
  await getSql()`DELETE FROM db_meta WHERE \`key\` = 'pictures_deletions_seq'`;
  konto.stop(true);
  bucket.stop(true);
  for (const [key, value] of before) if (value === undefined) delete process.env[key];
  else process.env[key] = value;
});

const ask = (path: string, who = 'me', init: RequestInit = {}) => app.request(path, { ...init, headers: { cookie: `fv-session=${who}`, ...init.headers } });
const send = (data: Uint8Array = PNG, who = 'me', headers: Record<string, string> = {}) =>
  ask('/api/pictures', who, { method: 'POST', body: data as unknown as BodyInit, headers: { 'content-length': String(data.length), ...headers } });
type Kept = { picture: { id: string; path: string } };

describe('keeping a picture', () => {
  test('the room first, then the file, and anyone with the address is sent to it', async () => {
    log = [];
    const res = await send();
    expect(res.status).toBe(201);
    expect(log).toEqual([`reserve ${PNG.length}`, 'PUT file']);
    expect([...files.keys()][0]).toStartWith(`/test/${ME}/pictures/`);
    const { picture } = (await res.json()) as Kept;
    const shown = await app.request(picture.path);
    expect(shown.status).toBe(302);
    expect(shown.headers.get('location')).toContain('X-Amz-Signature=');
    expect(shown.headers.get('x-robots-tag')).toBe('noindex');
    const mine = (await (await ask('/api/pictures')).json()) as { pictures: unknown[]; room: unknown };
    expect(mine.pictures).toHaveLength(1);
    expect(mine.room).toEqual({ usedBytes: 7, quotaBytes: 1000 });
    expect(((await (await ask('/api/pictures', 'other')).json()) as { pictures: unknown[] }).pictures).toEqual([]);
  });
  test('what is no picture, has no room, or comes from somebody else is not kept', async () => {
    const files0 = files.size;
    expect((await send(new TextEncoder().encode('<svg onload="alert(1)"/>'))).status).toBe(415);
    quota = 10;
    expect((await send()).status).toBe(413);
    quota = 1000;
    kontoAnswers = false;
    expect((await send()).status).toBe(503);
    kontoAnswers = true;
    expect((await send(PNG, 'free')).status).toBe(402);
    expect((await send(PNG, 'nobody')).status).toBe(401);
    expect((await send(PNG, 'me', { 'sec-fetch-site': 'cross-site' })).status).toBe(403);
    expect((await send(PNG, 'me', { 'content-length': '9000000' })).status).toBe(413);
    expect(files.size).toBe(files0);
  });
  test('without a bucket the upload is off, whoever asks', async () => {
    delete process.env.S3_BUCKET;
    expect((await app.request('/api/pictures')).status).toBe(404);
    useBucket();
    expect((await app.request('/api/pictures')).status).toBe(401);
  });
  test('the kind is read from the file', () => {
    expect(pictureType(PNG)).toBe('image/png');
    expect(pictureType(Uint8Array.of(0xff, 0xd8, 0xff, 0xe0))).toBe('image/jpeg');
    expect(pictureType(new TextEncoder().encode('RIFF1234WEBPVP8 '))).toBe('image/webp');
    expect(pictureType(new TextEncoder().encode('GIF89a'))).toBeNull();
  });
});

describe('taking a picture away', () => {
  test('only its owner can; the file goes first, and then the room comes back', async () => {
    const { picture } = (await (await send()).json()) as Kept;
    expect(await (await ask(`/api/pictures/${picture.id}`, 'other', { method: 'DELETE' })).json()).toEqual({ removed: false });
    log = [];
    expect(await (await ask(`/api/pictures/${picture.id}`, 'me', { method: 'DELETE' })).json()).toEqual({ removed: true });
    expect(log).toEqual(['DELETE file', 'release 1']);
    expect((await app.request(picture.path)).status).toBe(404);
  });
  test('when konto does not answer, the room comes back later', async () => {
    const { picture } = (await (await send()).json()) as Kept;
    kontoAnswers = false;
    await ask(`/api/pictures/${picture.id}`, 'me', { method: 'DELETE' });
    kontoAnswers = true;
    expect((await app.request(picture.path)).status).toBe(404);
    await getSql()`UPDATE user_pictures SET removed_at = 1 WHERE id = ${picture.id}`;
    log = [];
    await tidyPictures();
    expect(log).toContain('release 1');
    expect((await getSql()`SELECT id FROM user_pictures WHERE id = ${picture.id}`) as unknown[]).toHaveLength(0);
  });
  test('the pictures of a deleted account are deleted', async () => {
    const { picture } = (await (await send(PNG, 'other')).json()) as Kept;
    deletions = [{ seq: 3, uid: OTHER }];
    await tidyPictures();
    expect((await app.request(picture.path)).status).toBe(404);
    expect([...files.keys()].filter((k) => k.includes(`/${OTHER}/`))).toEqual([]);
    expect((await ask('/api/pictures')).status).toBe(200);
  });
});

test('in the editor: a picture from the machine stands in the text, and on the shelf the next time', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pictures-'));
  delete process.env.S3_BUCKET;
  process.env.PICTURES_DIR = dir;
  const server = startServer({
    fetch(req: Request) {
      const headers = new Headers(req.headers);
      headers.set('cookie', `${req.headers.get('cookie') ?? ''}; fv-session=me`);
      return app.fetch(new Request(req, { headers }));
    },
  });
  const chrome = await Chrome.launch();
  try {
    const page = await chrome.open('about:blank');
    await page.setViewport({ width: 390, height: 780, mobile: true });
    await page.navigate(`${server.url.origin}/nb/manuskripter/ny`);
    const seen = await page.evaluate(async () => {
      const $ = <T extends HTMLElement>(s: string) => document.querySelector<T>(s)!;
      const until = async <T>(f: () => T) => {
        for (let i = 0; i < 200; i++) {
          const v = f();
          if (v) return v;
          await new Promise((r) => setTimeout(r, 50));
        }
        throw new Error(`never: ${f}`);
      };
      const canvas = document.createElement('canvas');
      canvas.width = 4000;
      canvas.height = 1000;
      const blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), 'image/jpeg'));
      $('[data-ms-do=picture]').click();
      const data = new DataTransfer();
      data.items.add(new File([blob], 'camera.jpg', { type: 'image/jpeg' }));
      const input = $<HTMLInputElement>('[data-pic-file]');
      input.files = data.files;
      input.dispatchEvent(new Event('change'));
      const text = await until(() => $<HTMLTextAreaElement>('[data-editor-content]').value);
      $('[data-ms-show=read]').click();
      const img = await until(() => document.querySelector<HTMLImageElement>('[data-editor-preview] img')).catch(() => { throw new Error(text + $('[data-editor-preview]').innerHTML); });
      await until(() => img.naturalWidth);
      const across = [img.naturalWidth, img.naturalHeight];
      $('[data-ms-show=write]').click();
      $('[data-ms-do=picture]').click();
      await until(() => document.querySelectorAll('.ms-shelf li').length >= 1);
      const shelf = document.querySelectorAll('.ms-shelf li').length;
      const remove = () => $('.ms-shelf .fl-chip');
      remove().click();
      const sure = remove().textContent;
      remove().click();
      await until(() => document.querySelectorAll('.ms-shelf li').length === shelf - 1);
      return { text, across, sure, wide: document.documentElement.scrollWidth > innerWidth };
    });
    expect(seen.text).toMatch(/^!\[\]\(http:\/\/[^)]+\/bilde\/[A-Za-z0-9_-]{22}\.jpg\)\n\n$/);
    expect(seen).toMatchObject({ across: [2560, 640], sure: 'Slette for godt?', wide: false });
  } finally {
    await chrome.close();
    server.stop(true);
    useBucket();
    rmSync(dir, { recursive: true, force: true });
  }
}, 60_000);
