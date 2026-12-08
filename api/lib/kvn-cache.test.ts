/**
 * Vakta for #102: en KVN-mappinghenting frøs appen i 3–11 s fordi hver
 * forespørsel leste og parset mappingfilene på nytt, synkront på event-loopen.
 * `getAvailableMappings()` parset ALLE filene per kall (så `/kvn/all` parset
 * hver fil to ganger), `getKvnMappingData()` gjorde to rå `loadUkvnMapping` og
 * kjørte hele verseMap-løkka per kall, og `/kvn/all` ble serialisert på nytt
 * per forespørsel.
 *
 * Målet er antall `JSON.parse` (lasteren gjør nøyaktig ett per fil — `fs`-
 * funksjonene lar seg ikke avlytte fra pakka) og at svarene er byte-for-byte
 * det `res.json` ga før. Målingen kjøres i et eget program
 * (`kvn-cache.probe.ts`) fordi andre testfiler stubber `src/lib/bible`
 * prosess-globalt. Kjøres med `npm test` (= `bun test api`).
 */
import { test, expect, beforeAll } from 'bun:test';
import { join } from 'node:path';

// Første kall laster hele katalogen (over tusen filer i en utviklingsklone).
let m: any;
beforeAll(() => {
  const run = Bun.spawnSync(['bun', join(import.meta.dir, 'kvn-cache.probe.ts')], {
    stderr: 'pipe',
    stdout: 'pipe',
  });
  if (run.exitCode !== 0) throw new Error(`probe feilet: ${run.stderr.toString()}`);
  m = JSON.parse(run.stdout.toString().trim().split('\n').pop()!);
}, 120_000);

test('hver fil parses høyst én gang, uansett hvor mange ganger og fra hvilken rute', () => {
  expect(m.firstParses).toBeGreaterThan(0);
  expect(m.repeatParses).toBe(0);
});

test('et alias og det kanoniske navnet er SAMME parsede fil', () => {
  expect(m.aliasResolves).toBe('dnb2024_nb');
  expect(m.aliasSameFile).toBe(true);
});

test('kartleggeren deler fila med resten (reading-texts går via getMapper)', () => {
  expect(m.mapperParses).toBe(0);
});

test('en ukjent id gir null/kaster som før, og forgifter ikke cachen', () => {
  expect(m.unknownData).toBeNull();
  expect(m.unknownRawThrows).toBe(true);
  expect(m.osnbStillLoads).toBe(true);
  expect(m.unknownStatus).toBe(404);
});

for (const [name, key] of [
  ['/kvn/all', 'all'],
  ['/kvn', 'list'],
  ['/kvn/:id', 'one'],
] as const) {
  test(`${name}: andre kall parser og serialiserer ingenting, svaret er byte-for-byte det gamle`, () => {
    const r = m[key];
    expect(r.status).toBe(200);
    expect(r.parse).toBe(0);
    expect(r.stringify).toBe(0);
    expect(r.same).toBe(true);
    expect(r.equalsOldExpression).toBe(true);
    expect(r.contentType).toBe('application/json; charset=utf-8');
    expect(r.cacheControl).toBe(key === 'all' ? 'public, max-age=86400' : 'no-cache');
  });
}
