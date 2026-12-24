import { afterAll, beforeAll, describe, expect, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { createServer, type AddressInfo } from 'node:net';
import { join } from 'node:path';
import { startServer } from './test-server.ts';

// A deploy stopped on four red tests because another program held the test
// server's port on 127.0.0.1 and answered 407 in its place (#355).

const ROOT = join(import.meta.dir, '..');

describe('a port another program holds on 127.0.0.1', () => {
  const holder = createServer((socket) => {
    socket.on('error', () => {});
    socket.end('HTTP/1.1 407 Proxy Authentication Required\r\nContent-Length: 0\r\nConnection: close\r\n\r\n');
  });
  let port: number;

  beforeAll(async () => {
    await new Promise<void>((resolve) => holder.listen(0, '127.0.0.1', resolve));
    port = (holder.address() as AddressInfo).port;
  });
  afterAll(() => {
    holder.close();
  });

  test('is an error, not a server whose address the other one answers', () => {
    expect(() => startServer({ port, fetch: () => new Response('ours') }).stop(true)).toThrow(/in use/);
  });

  test('is not the port a server gets when it asks for any free one', async () => {
    const server = startServer({ fetch: () => new Response('ours') });
    try {
      expect(server.port).not.toBe(port);
      expect(await (await fetch(server.url)).text()).toBe('ours');
    } finally {
      server.stop(true);
    }
  });
});

test('a program that listens on every address or on ::1 does not take over a running server', async () => {
  const server = startServer({ fetch: () => new Response('ours') });
  try {
    for (const host of ['::', '::1']) {
      const other = createServer((socket) => socket.destroy());
      await new Promise<void>((resolve, reject) => other.once('error', reject).listen(server.port, host, resolve));
      try {
        expect(await (await fetch(server.url, { keepalive: false })).text()).toBe('ours');
      } finally {
        other.close();
      }
    }
  } finally {
    server.stop(true);
  }
});

describe('every test server comes from the helper', () => {
  const HELPER = 'test/test-server.ts';
  const files = ['test/**/*.{ts,tsx}', 'src/**/*.test.{ts,tsx}', 'mcp/test/**/*.{ts,tsx}']
    .flatMap((pattern) => [...new Bun.Glob(pattern).scanSync(ROOT)])
    .filter((f) => f !== HELPER);
  const matching = (pattern: RegExp) => files.filter((f) => pattern.test(readFileSync(join(ROOT, f), 'utf8')));

  test('the sweep sees the tests in all three places', () => {
    for (const f of ['test/offline-les.test.ts', 'src/lib/db-avbrudd-503.test.ts', 'mcp/test/cli.test.ts']) {
      expect(files).toContain(f);
    }
  });

  test('none calls Bun.serve itself', () => {
    expect(matching(/Bun\.serve\(/)).toEqual([]);
  });

  // `localhost` can be ::1, where somebody else may hold the port: use `server.url`.
  test('none calls its server as localhost', () => {
    expect(matching(/localhost:\$\{/)).toEqual([]);
  });
});
