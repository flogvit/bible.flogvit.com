// Jerusalem through the ages (#622, docs/claude/jerusalem.md), for free-bible/graphics: the hill at each time, and each
// thing that is drawn for it alone. The people are from the pictures of the stories, and are there already.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bookName, booksData } from '../src/lib/books-data.ts';
import { makeT, tEnum } from '../src/lib/i18n.ts';
import { JERUSALEM } from '../src/lib/jerusalem.ts';
import type { Drawn } from './export-graphics.ts';

const read = (path: string) => readFileSync(join(import.meta.dir, '..', path), 'utf8');

export function jerusalem(file: (title: string, viewBox: string, inside: string) => string): (Drawn & { svg: string })[] {
  const t = makeT('en');
  const seen = JERUSALEM.map(({ id, verse: { book, chapter, from } }): Drawn & { svg: string } => {
    const title = `Jerusalem: ${tEnum(t, 'jeru.at.', id)}`;
    const [, viewBox, inside] = /^<svg[^>]* viewBox="([^"]+)"[^>]*>([^]*)<\/svg>\s*$/.exec(read(`public/img/jerusalem/${id}.svg`))!;
    return { file: `jerusalem/${id}.svg`, kind: 'Jerusalem', title, verse: `${bookName(booksData[book - 1]!, 'en')} ${chapter}:${from}`, svg: file(title, viewBox!, inside!) };
  });
  const own = new Set([...read('assets/jerusalem.svg').matchAll(/^<g id="([^"]+)"/gm)].map(([, name]) => name!));
  const things = [...read('public/img/jerusalem.svg').matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([^]*?)<\/symbol>/g)].filter(([, name]) => own.has(name!));
  return [...seen, ...things.map(([, name, viewBox, inside]): Drawn & { svg: string } => ({ file: `jerusalem/things/${name}.svg`, kind: 'Jerusalem thing', title: name!, svg: file(name!, viewBox!, inside!) }))];
}
