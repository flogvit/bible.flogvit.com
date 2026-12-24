// Berikelse av lesetekster med verstekster — delt av API-ruten
// (routes/api/reading-texts.ts) og lesetekst-detaljsiden (routes/pages/
// overview.tsx). Håndterer KVN-mapping (osmain → osnb for tekst, osmain →
// visningsmapping for nummer) og del-slicing (a/b/c).

import { getVerse, type ReadingTextWithSlots, type VerseRange } from './bible.ts';
import { UkvnMapper, loadUkvnMapping, ukvnEncode, ukvnDecode, sliceReadingPart, resolveMappingId } from '@free-bible/kvn';
import { verseRefBook, verseRefMarks } from './verse-ref-label.ts';
import { getChapterVerseCount } from './verse-counts.ts';
import { registrerMinnekilde } from './minne-regnskap.ts';

const mapperCache = new Map<string, UkvnMapper>();
registrerMinnekilde('reading-text-enrich/mapperCache', () => ({ oppforinger: mapperCache.size }));
function getCachedMapper(mappingId: string): UkvnMapper {
  if (!mapperCache.has(mappingId)) {
    mapperCache.set(mappingId, new UkvnMapper(loadUkvnMapping(mappingId)));
  }
  return mapperCache.get(mappingId)!;
}

function osmainTo(
  bookId: number,
  chapter: number,
  verse: number,
  mappingId: string,
  part = 0,
): { chapter: number; verse: number; part: number } {
  const mapper = getCachedMapper(mappingId);
  const decoded = ukvnDecode(mapper.toTkvn(ukvnEncode(bookId, chapter, verse, part)));
  return { chapter: decoded.chapter, verse: decoded.verse, part: decoded.part };
}

export interface VersePlace {
  chapter: number;
  verse: number;
  part?: string;
}

export interface EnrichedVerse extends VersePlace {
  text: string;
}

/** Løser versene for én VerseRange (osmain-koordinater) i ønsket bibel + visningsmapping. */
async function rangeToVerses(
  range: VerseRange,
  bible: string,
  displayMapping: string,
): Promise<EnrichedVerse[]> {
  const out: EnrichedVerse[] = [];
  const end = range.verse_end ?? range.verse_start;
  for (let v = range.verse_start; v <= end; v++) {
    const letter =
      v === range.verse_start && range.part_start ? range.part_start
      : v === end && range.part_end ? range.part_end
      : null;
    const partNum = letter ? letter.charCodeAt(0) - 96 : 0;
    const osnb = osmainTo(range.book_id, range.chapter, v, 'osnb', partNum);
    const verse = await getVerse(range.book_id, osnb.chapter, osnb.verse, bible);
    if (!verse?.text.trim()) continue;

    // A part that is a WHOLE verse with us (`osnb.part === 0`) is shown whole.
    // Otherwise the verse is cut, but never to nothing: a one-sentence verse has
    // no second half, and the whole verse is a better answer than a hole (#325).
    let verseText = verse.text;
    let part: string | undefined;
    if (letter && osnb.part > 0) {
      const cut = sliceReadingPart(verse.text, partNum, Math.max(2, partNum));
      if (cut.trim()) {
        verseText = cut;
        part = letter;
      }
    }
    const display = osmainTo(range.book_id, range.chapter, v, displayMapping, partNum);
    out.push({ chapter: display.chapter, verse: display.verse, text: verseText, ...(part && { part }) });
  }
  return out;
}

/** Beriker en lesetekst med verstekster, keyed på hver dels display_ref. */
export async function enrichWithVerseText(
  text: ReadingTextWithSlots,
  bible: string,
  mapping: string,
): Promise<ReadingTextWithSlots & { verses: Record<string, EnrichedVerse[]> }> {
  const verses: Record<string, EnrichedVerse[]> = {};
  const resolvedMapping = resolveMappingId(mapping) || 'osnb';

  for (const slot of text.slots) {
    for (const option of slot.options) {
      for (const part of option.parts) {
        const key = part.display_ref;
        if (verses[key]) continue;
        const aggregated: EnrichedVerse[] = [];
        for (const range of part.ranges) {
          aggregated.push(...(await rangeToVerses(range, bible, resolvedMapping)));
        }
        verses[key] = aggregated;
      }
    }
  }
  return { ...text, verses };
}

/**
 * Ordboksnøkkelen for lesningstypen en bok hører til.
 *
 * Returnerer NØKKELEN, ikke teksten. Funksjonen returnerte norske etiketter
 * («Salme», «GT-tekst»), og den lekkasjen var usynlig for norsk-vakta fordi
 * lesetekstene bare finnes på `nb` og blokka derfor aldri rendres under `/en/`
 * (#34). Kallstedene oversetter selv.
 */
export function readingTypeKey(bookId: number):
  'rt.psalm' | 'rt.ot' | 'rt.acts' | 'rt.gospel' | 'rt.revelation' | 'rt.epistle' {
  if (bookId === 19) return 'rt.psalm';
  if (bookId <= 39) return 'rt.ot';
  if (bookId === 44) return 'rt.acts';
  if (bookId >= 40 && bookId <= 43) return 'rt.gospel';
  if (bookId === 66) return 'rt.revelation';
  return 'rt.epistle';
}

/**
 * Referanselinja leseren ser — bygget av VERSENE som faktisk vises (#92).
 *
 * Den sto som `Jes 64,6b-65,2@dnb2024`: rå markup med mapping-id-en i behold.
 * `@dnb2024` er en intern nøkkel — den sier hvilken utgaves nummerering
 * adressen er skrevet i — og leseren har verken bruk for den eller mulighet til
 * å tolke den. Å bare STRIPPE den ville gjort etiketten pen og fortsatt gal:
 * versene rendres i leserens valgte nummerering, så en etikett i kildens
 * nummerering lover et annet sted enn blokka viser. Etiketten bygges derfor av
 * de samme versene som står under den, og kan da ikke lyve.
 *
 * Kapittelskillet slås sammen bare når forrige vers ER kapittelets siste — ellers
 * ville «Rom 9,2-5» + «Rom 10,1-4» blitt til «Rom 9,2-10,4», altså to lesninger
 * slått sammen til én sammenhengende som ikke finnes.
 */
export function formatVerseRefLabel(bookId: number, verses: VersePlace[]): string {
  if (verses.length === 0) return '';
  interface Run { fromCh: number; from: number; fromPart?: string; toCh: number; to: number; toPart?: string }
  const runs: Run[] = [];
  for (const v of verses) {
    const last = runs[runs.length - 1];
    const contiguous =
      last &&
      ((v.chapter === last.toCh && v.verse === last.to + 1) ||
        (v.chapter === last.toCh + 1 && v.verse === 1 && last.to === getChapterVerseCount(bookId, last.toCh)));
    if (contiguous) {
      last!.toCh = v.chapter;
      last!.to = v.verse;
      last!.toPart = v.part;
    } else {
      runs.push({ fromCh: v.chapter, from: v.verse, fromPart: v.part, toCh: v.chapter, to: v.verse, toPart: v.part });
    }
  }
  const [mark, dash] = verseRefMarks();
  const spans = runs.map((r) => {
    const start = `${r.fromCh}${mark}${r.from}${r.fromPart ?? ''}`;
    if (r.fromCh === r.toCh && r.from === r.to) return start;
    const end = r.toCh === r.fromCh ? `${r.to}${r.toPart ?? ''}` : `${r.toCh}${mark}${r.to}${r.toPart ?? ''}`;
    return `${start}${dash}${end}`;
  });
  return `${verseRefBook(bookId)} ${spans.join('; ')}`;
}

/**
 * Reserveetiketten når vi ikke har ett eneste vers å bygge den av — mapping-id-en
 * fjernes, for den er intern uansett hvorfor teksten mangler.
 */
export function refTextWithoutSystem(ref: string): string {
  const atIdx = ref.lastIndexOf('@');
  return atIdx === -1 ? ref : ref.slice(0, atIdx).trim();
}

/**
 * A reading named without its text, in the numbering our own edition has, and
 * where to read it. The ranges are stored in another numbering (osmain): a list
 * that wrote them as they are said Isa 9:1-2 of a page that has 8:23-9:1.
 * `span` is null when the reading is in several places.
 */
export function readingPlace(ranges: VerseRange[]): { label: string; span: { chapter: number; from: number; to: number } | null } {
  const bookId = ranges[0]!.book_id;
  const verses: VersePlace[] = [];
  for (const range of ranges) {
    const end = range.verse_end ?? range.verse_start;
    for (let v = range.verse_start; v <= end; v++) {
      const letter = (v === range.verse_start && range.part_start) || (v === end && range.part_end) || '';
      const at = osmainTo(bookId, range.chapter, v, 'osnb', letter ? letter.charCodeAt(0) - 96 : 0);
      verses.push({ chapter: at.chapter, verse: at.verse, ...(letter && at.part > 0 && { part: letter }) });
    }
  }
  const [first] = verses;
  const together = verses.every((v, i) => v.chapter === first!.chapter && v.verse === first!.verse + i);
  return {
    label: formatVerseRefLabel(bookId, verses),
    span: together ? { chapter: first!.chapter, from: first!.verse, to: verses.at(-1)!.verse } : null,
  };
}
