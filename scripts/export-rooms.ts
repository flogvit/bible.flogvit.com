// The places one walks into (#621, docs/claude/go-inside.md), for free-bible/graphics: what is seen
// at each stop, and each thing that is drawn for a place alone. The people in the rooms are
// from the pictures of the stories, and are there already.

import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { bookName, booksData } from '../src/lib/books-data.ts';
import { makeT, tEnum } from '../src/lib/i18n.ts';
import { INSIDE_PLACES } from '../src/lib/inside.ts';
import type { Drawn } from './export-graphics.ts';

const read = (path: string) => readFileSync(join(import.meta.dir, '..', path), 'utf8');

export function rooms(file: (title: string, viewBox: string, inside: string) => string): (Drawn & { svg: string })[] {
  const t = makeT('en');
  return INSIDE_PLACES.flatMap(({ id, stops }) => {
    const place = tEnum(t, 'inside.', id);
    const seen = stops.map((stop): Drawn & { svg: string } => {
      const title = `${place}: ${tEnum(t, 'inside.at.', stop.id)}`;
      const [, viewBox, inside] = /^<svg[^>]* viewBox="([^"]+)"[^>]*>([^]*)<\/svg>\s*$/.exec(read(`public/img/inside/${id}-${stop.id}.svg`))!;
      const { book, chapter, from } = stop.verse;
      return { file: `rooms/${id}/${stop.id}.svg`, kind: 'room', title, verse: `${bookName(booksData[book - 1]!, 'en')} ${chapter}:${from}`, svg: file(title, viewBox!, inside!) };
    });
    const own = new Set([...read(`assets/inside/${id}.svg`).matchAll(/^<g id="([^"]+)"/gm)].map(([, name]) => name!));
    const things = [...read(`public/img/inside/${id}.svg`).matchAll(/<symbol id="([^"]+)" viewBox="([^"]+)">([^]*?)<\/symbol>/g)].filter(([, name]) => own.has(name!));
    return [...seen, ...things.map(([, name, viewBox, inside]): Drawn & { svg: string } => ({ file: `rooms/${id}/things/${name}.svg`, kind: 'room thing', title: name!, svg: file(name!, viewBox!, inside!) }))];
  });
}
