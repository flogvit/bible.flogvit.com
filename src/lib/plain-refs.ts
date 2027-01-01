// Bible references written out in a sentence: «Se Joh 3,16 og 1 Mos 1,1-3». They become links in a
// text (views/inline-refs.tsx), and say which books a manuscript in the catalogue is about.

import { findBook } from './books-data.ts';
import { currentContentLanguage } from './lang.ts';
import { parseStandardRef, refSegmentToUrl } from './standard-ref-parser.ts';

// Kandidat: valgfritt bok-nummer (1-5), stor forbokstav, så kapittel og
// eventuelt «,vers» eller «:vers», «-tilVers» og «.flere». Valideres mot book-aliases
// via parseStandardRef før det lenkes — «Se 3» o.l. slipper ikke gjennom.
// A number with a full stop («1. Johannes 1») is read as the book's number, unless
// it ends a longer number or a verse range: «613. Salme 83», «2-3. Joh 1:4» (#358).
const PLAIN_REF_RE =
  /((?<![\wæøåÆØÅ]|\d[:,.–-])[1-5]\.\s?|[1-5]\s?)?([A-ZÆØÅ][a-zæøå]+)\.?\s(\d+)((?:(?:\s?,\s?|:)\d+(?:\s?[-–]\s?\d+)?(?:\s?\.\s?\d+(?:\s?[-–]\s?\d+)?)*)?)/g;

export interface PlainRef {
  bookId: number;
  start: number;
  end: number;
  text: string;
  ref: string; // normalisert, parsebar referansestreng (data-ref)
  url: string;
}

/** `lang`: the language of the text, whose names of the books are read. */
export function findPlainRefs(text: string, lang = currentContentLanguage()): PlainRef[] {
  const found: PlainRef[] = [];
  PLAIN_REF_RE.lastIndex = 0;
  let m: RegExpExecArray | null;

  while ((m = PLAIN_REF_RE.exec(text)) !== null) {
    const [matched, numPrefix, bookWord, chapterStr, versePart] = m;

    // Ordgrense foran: ikke midt i et ord/tall
    const before = text[m.index - 1];
    if (before && /[\wæøåÆØÅ]/.test(before)) continue;

    const book = findBook(`${numPrefix ?? ''}${bookWord}`, lang);
    const chapter = parseInt(chapterStr!, 10);
    if (!book || chapter < 1 || chapter > book.chapters) {
      // Read on from the name in «hendelse 2. Neh 12:12», where the number ends the sentence
      // before, and from the number in «Se 1. Joh 2,1», where «Se 1» is no reference.
      const prefix = numPrefix ?? '';
      PLAIN_REF_RE.lastIndex = m.index + prefix.length + (prefix.includes('.') ? 0 : bookWord!.length);
      continue;
    }

    // Normalisert referanse ("1 Mos 1,1-3" med enkle mellomrom)
    const normVerse = (versePart ?? '').replace(/\s+/g, '').replace(':', ',');
    const ref = `${book.short_name} ${chapter}${normVerse}`;
    const segments = parseStandardRef(ref);
    const first = segments[0];
    if (!first) continue;

    found.push({
      bookId: book.id,
      start: m.index,
      end: m.index + matched!.length,
      text: matched!,
      ref,
      url: refSegmentToUrl(first),
    });
  }
  return found;
}
