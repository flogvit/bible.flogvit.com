// hono under 4.13.27 har kjente sikkerhetsråd (#317): GHSA-35wx-x9pq-979x
// (app.mount() med etterslepende /), GHSA-4g8q-x826-x59j (TrieRouter, som
// standardrouteren faller tilbake til: et parameterregex som kan matche / og
// etterslepende /), GHSA-w7f3-43qv-6mx9 (except() i hono/combine, som alltid
// bruker TrieRouter), GHSA-j3r2-rrfw-mq2r (validator() og flere medietyper) og
// GHSA-wc4m-2pcm-27j4 (LinearRouter i hono/quick) — alle middleware-omgåelser.
// Ingen av dem treffer koden slik den er i dag (ingen mount/except/validator/
// hono/quick, og parameterregexene våre matcher ikke /), men gulvet holder dem
// ute av imaget uansett. Under 4.13.26: GHSA-fchq-xxfc-3c5m
// (#305, Host rett inn i URL-en i AWS Lambda-adapterne, som vi ikke bruker), og
// under 4.13.23 GHSA-mhwf-w6q6-q58w (getPath dropper første segment på Bun uten Host),
// GHSA-586x-c76g-h528 og GHSA-656w-x92q-369m (TrieRouter) (#276). bibel og
// bibel-mcp bygges hver fra sin lås, så gulvet sjekkes i BEGGE — rotas
// `bun test` hopper over mcp/, men låsen er bare tekst og kan leses herfra.
//
// Vakta står på LÅSEN, ikke på node_modules: imaget installeres fra låsen, og
// et arbeidstres node_modules kan være delt med andre kloner.
//
// ALLE hono-oppføringer telles, også en nøstet kopi (`"<pakke>/hono": [...]`)
// som en avhengighet drar inn med sitt eget område — den havner i imaget like
// mye som toppnivåets. Låsen leses med den samme parseren som
// `laaste-avhengigheter.test.ts` bruker (`scripts/laaste-avhengigheter.ts`).
//
// cross-spawn under 7.1.0 har GHSA-ghv9-86vm-4v8m (CVE-2026-137199, kritisk:
// kommandoinjeksjon på Windows ved .bat/.cmd). Den kommer bare inn i
// mcp/bun.lock, gjennom @modelcontextprotocol/sdk (#299).

import { describe, expect, test } from 'bun:test';
import fs from 'node:fs';
import path from 'node:path';
import { lockedVersions } from '../scripts/laaste-avhengigheter.ts';

const HONO_GULV = '4.13.27';
const CROSS_SPAWN_GULV = '7.1.0';
const ROT = path.join(import.meta.dir, '..');

/** Versjonene under gulvet. Tom liste = grønt; en lås uten pakka er en feil. */
function underGulvet(lås: string, pakke = 'hono', gulv = HONO_GULV): string[] {
  const versjoner = lockedVersions(lås, pakke);
  if (versjoner.length === 0) throw new Error(`fant ikke ${pakke} i låsen`);
  return versjoner.filter((v) => Bun.semver.order(v, gulv) < 0);
}

/** En minimal lås i buns form (JSONC, etterslepende komma). */
function låsMed(packages: Record<string, string>): string {
  const linjer = Object.entries(packages).map(([k, ident]) => `    "${k}": ["${ident}", "", {}, "sha512-x"],`);
  return `{\n  "lockfileVersion": 1,\n  "workspaces": {},\n  "packages": {\n${linjer.join('\n')}\n  }\n}\n`;
}

describe('hono er over gulvet for kjente råd (#276, #305, #317)', () => {
  for (const lås of ['bun.lock', 'mcp/bun.lock']) {
    test(`${lås} låser hono ${HONO_GULV} eller nyere`, () => {
      expect(underGulvet(fs.readFileSync(path.join(ROT, lås), 'utf-8'))).toEqual([]);
    });
  }

  test('vakta fanger en nøstet gammel kopi selv når toppnivået er løftet', () => {
    const lås = låsMed({ hono: 'hono@4.13.27', '@hono/node-server/hono': 'hono@4.13.23' });
    expect(underGulvet(lås)).toEqual(['4.13.23']);
  });

  test('en annen pakke som bare HETER noe på /hono telles ikke', () => {
    const lås = låsMed({ hono: 'hono@4.13.27', '@scope/hono': '@scope/hono@1.0.0' });
    expect(underGulvet(lås)).toEqual([]);
  });

  test('sammenligningen er semver, ikke tekst: 4.13.100 er over, 4.9.99 er under', () => {
    const lås = (v: string) => låsMed({ hono: `hono@${v}` });
    expect(underGulvet(lås('4.13.100'))).toEqual([]);
    expect(underGulvet(lås('4.14.0'))).toEqual([]);
    expect(underGulvet(lås('4.9.99'))).toEqual(['4.9.99']);
    expect(underGulvet(lås('4.13.26'))).toEqual(['4.13.26']);
    expect(underGulvet(lås('4.13.27-rc.1'))).toEqual(['4.13.27-rc.1']);
  });

  test('en lås uten hono er rød, ikke stille grønn', () => {
    expect(() => underGulvet(låsMed({ zod: 'zod@4.6.7' }))).toThrow('fant ikke hono');
  });
});

describe('cross-spawn er over gulvet for kjente råd (#299)', () => {
  test(`mcp/bun.lock låser cross-spawn ${CROSS_SPAWN_GULV} eller nyere`, () => {
    const lås = fs.readFileSync(path.join(ROT, 'mcp/bun.lock'), 'utf-8');
    expect(underGulvet(lås, 'cross-spawn', CROSS_SPAWN_GULV)).toEqual([]);
  });

  test('7.0.6 er under gulvet', () => {
    const lås = låsMed({ 'cross-spawn': 'cross-spawn@7.0.6' });
    expect(underGulvet(lås, 'cross-spawn', CROSS_SPAWN_GULV)).toEqual(['7.0.6']);
  });
});
