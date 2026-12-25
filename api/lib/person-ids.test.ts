/**
 * Guard for #151: every person id the API hands out answers on
 * `/api/persons/<id>`.
 *
 * Persons are stored under `persons.name`, but the API hands out the `id` inside
 * the content, and 69 of those ids answered 404. So did 2 214 of 11 586
 * relations, each one a request from our own person page.
 *
 * RULE measures the lookup and the relations as plain logic. SURFACE asks the
 * real router over HTTP on a small database. DATA asks it about the whole
 * `data/bible.db`: that file is not in git, so DATA is skipped where it is
 * missing, but the deploy always has it.
 */
import { test, expect, describe, beforeAll, afterAll } from 'bun:test';
import { Database } from 'bun:sqlite';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { buildPersonIndex, keepLiveRelations, resolvePersonId, RENAMED_PERSON_IDS } from '../../src/lib/person-ids';

const ROOT = join(import.meta.dir, '..', '..');
const BIBLE_DB = join(ROOT, 'data', 'bible.db');

type Person = {
  id: string;
  name: string;
  family?: Record<string, string | string[] | null>;
  relatedPersons?: string[];
};

const relationsOf = (p: Person): string[] =>
  [...Object.values(p.family ?? {}), p.relatedPersons ?? []].flat().filter((id): id is string => id !== null);

/** Starts the person API with `dir` as its working directory. */
async function startApi(dir: string) {
  const child = Bun.spawn(['bun', join(import.meta.dir, 'person-server.fixture.ts')], {
    cwd: dir,
    stdout: 'pipe',
    stderr: 'ignore',
  });
  const { value } = await child.stdout.getReader().read();
  const port = Number(new TextDecoder().decode(value).trim());
  if (!port) throw new Error('the person API did not start');
  const get = (path: string) => fetch(`http://127.0.0.1:${port}/api/persons${path}`);
  return {
    person: (id: string) => get(`/${encodeURIComponent(id)}`),
    list: async (query = '') => (await (await get(query)).json()) as Person[],
    stop: () => child.kill(),
  };
}
type Api = Awaited<ReturnType<typeof startApi>>;

describe('RULE', () => {
  const index = buildPersonIndex([
    { name: 'joram', id: 'joram-juda' },
    { name: 'absalom', id: 'absalom' },
    { name: 'absalom---finnes-allerede', id: 'absalom' },
    { name: 'jisreel', id: 'jisreel-hoseas-sonn' },
    { name: 'potifers-hustru', id: 'potifers-hustru' },
    { name: 'josef-jakobs-sonn', id: 'josef-jakobs-sonn' },
    { name: 'naama', id: 'naama' },
  ]);

  test('a person is found by row name, by the id the API hands out, by a renamed id and by the ø form', () => {
    expect(resolvePersonId(index, 'joram')).toBe('joram');
    expect(resolvePersonId(index, 'joram-juda')).toBe('joram');
    expect(resolvePersonId(index, 'potifars-kone')).toBe('potifers-hustru');
    expect(resolvePersonId(index, 'jisreel-hoseas-sønn')).toBe('jisreel');
  });

  test('the row name wins over another row that carries it as id', () => {
    expect(resolvePersonId(index, 'absalom')).toBe('absalom');
  });

  test('it never guesses', () => {
    for (const id of ['josef', "na'ama", 'kongen-av-bela', 'skevas-sonn-1', 'Joram', '']) {
      expect(resolvePersonId(index, id)).toBeUndefined();
    }
  });

  test('a renamed id whose new row is missing is not found', () => {
    expect(resolvePersonId(index, 'agrippa-ii')).toBeUndefined();
  });

  test('a key every object has is not a person', () => {
    for (const id of ['constructor', '__proto__', 'toString']) {
      expect(resolvePersonId(index, id)).toBeUndefined();
    }
  });

  const isPerson = (id: string) => resolvePersonId(index, id) !== undefined;

  test('a dead relation goes, a live one stays as written and in its place', () => {
    const person = {
      id: 'x',
      name: 'X',
      summary: 'josef',
      roles: ['josef'],
      family: {
        father: 'josef',
        mother: 'potifars-kone',
        spouse: null,
        siblings: ['joram-juda', 'josef', 'naama'],
        children: ['josef'],
      },
      relatedPersons: ['josef', 'jisreel-hoseas-sønn', 'maltake', 'absalom'],
    };
    const before = structuredClone(person);
    expect(keepLiveRelations(person, isPerson)).toEqual({
      ...before,
      family: {
        father: null,
        mother: 'potifars-kone',
        spouse: null,
        siblings: ['joram-juda', 'naama'],
        children: [],
      },
      relatedPersons: ['jisreel-hoseas-sønn', 'absalom'],
    } as unknown as typeof person);
    expect(person).toEqual(before);
  });

  test('a person without family and relatedPersons gets neither', () => {
    const person: Person = { id: 'x', name: 'X' };
    expect(Object.keys(keepLiveRelations(person, isPerson))).toEqual(['id', 'name']);
  });
});

describe('SURFACE', () => {
  let dir: string;
  let api: Api;

  beforeAll(async () => {
    dir = mkdtempSync(join(tmpdir(), 'person-ids-'));
    mkdirSync(join(dir, 'data'));
    const db = new Database(join(dir, 'data', 'bible.db'));
    db.run('CREATE TABLE persons (id INTEGER PRIMARY KEY, name TEXT, content TEXT)');
    const row = (name: string, content: string) =>
      db.run('INSERT INTO persons (name, content) VALUES (?, ?)', [name, content]);
    const person = (name: string, more: object = {}) =>
      row(name, JSON.stringify({ id: name, name, era: 'jesus', roles: ['hersker'], keyEvents: [], ...more }));
    // As in data/bible.db: josef, maltake and glafyra are nobody we have.
    person('arkelaus', {
      family: { father: 'herodes-den-store', mother: 'maltake', siblings: ['filip'], spouse: 'glafyra', children: [] },
      relatedPersons: ['josef', 'filip', 'joram-juda', 'broken'],
    });
    person('herodes-den-store');
    person('filip');
    person('joram', { id: 'joram-juda' });
    row('broken', '{not json');
    db.close();
    api = await startApi(dir);
  });

  afterAll(() => {
    api?.stop();
    rmSync(dir, { recursive: true, force: true });
  });

  test('the lookup and every list give the same live relations', async () => {
    const one = (await (await api.person('arkelaus')).json()) as Person;
    expect(one.family).toEqual({
      father: 'herodes-den-store', mother: null, siblings: ['filip'], spouse: null, children: [],
    });
    expect(one.relatedPersons).toEqual(['filip', 'joram-juda']);
    for (const query of ['', '?role=hersker', '?era=jesus']) {
      expect((await api.list(query)).find((p) => p.id === 'arkelaus')).toEqual(one);
    }
  });

  test('the id the list hands out answers', async () => {
    const res = await api.person('joram-juda');
    expect(res.status).toBe(200);
    expect(await res.json()).toEqual(await (await api.person('joram')).json());
  });

  test('an unknown id is still a real 404 with JSON (#48)', async () => {
    for (const id of ['josef', 'broken', 'constructor']) {
      const res = await api.person(id);
      expect(res.status).toBe(404);
      expect(await res.json()).toEqual({ error: 'Person not found' });
    }
  });
});

describe.skipIf(!existsSync(BIBLE_DB))('DATA: all of data/bible.db', () => {
  let api: Api;
  let list: Person[];
  let stored: Map<string, Person>;

  beforeAll(async () => {
    const db = new Database(`file:${BIBLE_DB}?immutable=1`, { readonly: true });
    const rows = db.query('SELECT name, content FROM persons').all() as { name: string; content: string }[];
    db.close();
    stored = new Map(rows.map((r) => [r.name, JSON.parse(r.content)]));
    api = await startApi(ROOT);
    list = await api.list();
  });

  afterAll(() => api?.stop());

  const deadAmong = async (ids: Iterable<string>) => {
    const dead: string[] = [];
    for (const id of new Set(ids)) if ((await api.person(id)).status !== 200) dead.push(id);
    return dead;
  };

  test('every id and every relation in the list answers 200', async () => {
    expect(list.length).toBeGreaterThan(1700);
    expect(list.flatMap(relationsOf).length).toBeGreaterThan(9000);
    expect(await deadAmong(list.flatMap((p) => [p.id, ...relationsOf(p)]))).toEqual([]);
  }, 60_000);

  test('every address that answered before gives the same person, and only relations to nobody are gone', async () => {
    const wrong: string[] = [];
    const removed = new Set<string>();
    const rest = ({ family: _f, relatedPersons: _r, ...others }: Person) => others;
    for (const [name, before] of stored) {
      const now = (await (await api.person(name)).json()) as Person;
      if (!Bun.deepEquals(rest(now), rest(before))) wrong.push(name);
      const kept = new Set(relationsOf(now));
      for (const id of relationsOf(before)) if (!kept.has(id)) removed.add(id);
    }
    expect(wrong).toEqual([]);
    expect(removed.size).toBeGreaterThan(1000);
    expect((await deadAmong(removed)).length).toBe(removed.size);
  }, 60_000);

  test('every renamed id leads to a person, and was not one itself', () => {
    for (const [from, to] of RENAMED_PERSON_IDS) {
      expect(stored.has(from)).toBe(false);
      expect(stored.has(to)).toBe(true);
    }
  });

  test('no person is spelled with ø, æ or å, so folding cannot take an address that exists', () => {
    expect([...stored].filter(([name, p]) => /[øæå]/i.test(name + p.id))).toEqual([]);
  });
});
