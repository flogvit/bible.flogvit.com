/**
 * Guard for #374: the two routes that read the table `verse_mappings` are gone,
 * no code names the table, and the verse numberings under `/api/mappings/kvn`
 * are still there.
 *
 * The table was filled from `free-bible/generate/mappings`, which does not
 * exist, so `/api/mappings` answered an empty list and `/api/mappings/{id}` a
 * 404 for every id.
 */
import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createApp } from '../src/app.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const ROOT = Bun.fileURLToPath(new URL('..', import.meta.url));

describe('the routes', () => {
  const app = createApp();

  test.each(['/api/mappings', '/api/mappings/osnb', '/api/mappings/kjv'])('%s is an unknown address', async (path) => {
    const res = await app.request(path);
    expect(res.status).toBe(404);
    expect(await res.json()).toEqual({ error: 'Not found' });
  });

  test('/api/mappings/kvn still lists the numberings, and each id answers', async () => {
    const { mappings } = (await (await app.request('/api/mappings/kvn')).json()) as { mappings: { id: string }[] };
    expect(mappings.length).toBeGreaterThan(0);
    for (const { id } of mappings) {
      const res = await app.request(`/api/mappings/kvn/${id}`);
      expect(`${id} ${res.status}`).toBe(`${id} 200`);
      expect(await res.json()).toHaveProperty('verseMap');
    }
  });
});

describe('the code', () => {
  // `\b` leaves the MCP tool `list_verse_mappings` alone: it reads the kvn package.
  test('nothing that runs names the table, the migrations included', () => {
    const files = ['src', 'scripts', 'mcp/src'].flatMap((dir) =>
      [...new Bun.Glob('**/*.{ts,tsx}').scanSync(join(ROOT, dir))].map((file) => `${dir}/${file}`),
    );
    expect(files).toContain('src/lib/schema.ts');
    expect(files.filter((file) => /\bverse_mappings\b/.test(readFileSync(join(ROOT, file), 'utf8')))).toEqual([]);
  });
});
