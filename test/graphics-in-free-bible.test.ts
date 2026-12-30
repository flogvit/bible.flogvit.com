// The drawings lie in free-bible for everybody to use (#442), and are the ones the
// site shows. Red after a drawing is changed: run
//   bun scripts/export-graphics.ts --out <free-bible>/graphics
// commit it there, and update the free-bible that is used here.

import { expect, test, setDefaultTimeout } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { licenceOf, sourceMark, type Drawn } from '../scripts/export-graphics.ts';
import { FREE_BIBLE_DIR } from '../scripts/kvn-staging.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const dir = join(FREE_BIBLE_DIR, 'graphics');
const index = () => JSON.parse(readFileSync(join(dir, 'index.json'), 'utf8')) as { source: string; files: Drawn[] };

test('free-bible has the drawings of the site as they are now', () => {
  expect(existsSync(join(dir, 'index.json')), `no drawings in ${dir}: run scripts/export-graphics.ts`).toBe(true);
  expect(index().source, 'the drawings are changed: run scripts/export-graphics.ts').toBe(sourceMark());
});

test('every drawing in the list is there, says where it is from, and needs nothing from the site', () => {
  const wrong = index().files.filter(({ file }) => {
    if (!existsSync(join(dir, file))) return true;
    const svg = readFileSync(join(dir, file), 'utf8');
    return !svg.includes(`free-bible, ${licenceOf(file.split('/')[1]!)}</desc>`) || /var\(--|calc\(|<use|class="|undefined|NaN/.test(svg);
  });
  expect(wrong.map(({ file }) => file)).toEqual([]);
});
