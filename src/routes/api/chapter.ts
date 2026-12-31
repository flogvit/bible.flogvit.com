import { Hono } from 'hono';
import {
  getVerse,
  getVerses,
  getOriginalVerses,
  getOriginalVerse,
  getBookSummary,
  getChapterSummary,
  getChapterContext,
  getChapterInsight,
  getOriginalWord4Word,
  getOriginalWord4WordByVerse,
  getReferences,
  getReferencesByVerse,
  normalizeBibleId,
} from '../../lib/bible.ts';
import { currentContentLanguage } from '../../lib/lang.ts';
import { getCommentaryForChapter } from '../../lib/commentary-data.ts';
import { mainOsnbChapter, mapChapter, resolveMappingId } from '../../lib/verse-mapper.ts';
import { NO_CACHE, internFeil } from './util.ts';

const r = new Hono();

/**
 * Kapittelmetadata. Boksammendraget følger det FORESPURTE kapittelet (1), resten
 * `metaChapter` — med mapping er det osnb-kapittelet det meste av teksten står i.
 */
async function chapterMeta(bookId: number, chapter: number, metaChapter: number) {
  return {
    bookSummary: chapter === 1 ? await getBookSummary(bookId) : null,
    summary: await getChapterSummary(bookId, metaChapter),
    context: await getChapterContext(bookId, metaChapter),
    insight: await getChapterInsight(bookId, metaChapter),
    // Bibelkommentarene (#269), verk for verk: avsnittene på leserens språk med
    // kildens avsnitt ved siden av, og hvor hver seksjon står i osnb.
    commentary: await getCommentaryForChapter(bookId, metaChapter),
  };
}

/**
 * GET /api/chapter?book=&chapter=&bible=&mapping=&secondary=
 * Med `mapping` remappes versnummereringen fra osnb til målsystemet (KVN).
 */
r.get('/', async (c) => {
  const bookIdStr = c.req.query('book');
  const chapterStr = c.req.query('chapter');
  const bible = normalizeBibleId(c.req.query('bible')) || 'osnb';
  const mapping = normalizeBibleId(c.req.query('mapping'));
  const secondary = c.req.query('secondary');
  // Ord-for-ord og kryssreferanser følger INNHOLDSSPRÅKET (`?lang=`), som på
  // lesesiden — ikke utgaven. Sto som «nn for osnn, ellers nb», så en engelsk
  // leser fikk norske kryssreferanser her mens lesesiden viste engelske, og
  // offline-nedlastingen (#136), som bygger på dette svaret, lagret feil språk.
  const lang = currentContentLanguage();

  if (!bookIdStr || !chapterStr) {
    return c.json({ error: 'Missing required parameters: book and chapter' }, 400);
  }
  const bookId = parseInt(bookIdStr, 10);
  const chapter = parseInt(chapterStr, 10);
  if (isNaN(bookId) || isNaN(chapter)) {
    return c.json({ error: 'Invalid book or chapter number' }, 400);
  }
  if (bookId < 1 || bookId > 66) {
    return c.json({ error: 'Book ID must be between 1 and 66' }, 400);
  }
  if (chapter < 1 || chapter > 150) {
    return c.json({ error: 'Invalid chapter number' }, 400);
  }

  try {
    // KVN-kryssmapping når mapping er oppgitt.
    if (mapping && mapping !== 'osnb') {
      const resolvedMapping = resolveMappingId(mapping);
      if (!resolvedMapping) {
        return c.json({ error: `Unknown mapping: ${mapping}` }, 400);
      }
      const mapped = await mapChapter(bookId, chapter, resolvedMapping, bible);
      if (mapped.length === 0) return c.json({ error: 'Chapter not found' }, 404);

      // Vers med visningsnummerering; osnb-koordinatene bevares.
      const verses = mapped.map((m) => ({
        ...m.verse,
        chapter: m.displayChapter,
        verse: m.displayVerse,
        osnbChapter: m.osnbChapter,
        osnbVerse: m.osnbVerse,
        partial: m.partial,
      }));

      const originalVerses: { verse: number; text: string }[] = [];
      const word4word: Record<number, unknown[]> = {};
      const references: Record<number, unknown[]> = {};
      for (const m of mapped) {
        const orig = await getOriginalVerse(bookId, m.osnbChapter, m.osnbVerse);
        if (orig) originalVerses.push({ verse: m.displayVerse, text: orig.text });
        const w4w = await getOriginalWord4Word(bookId, m.osnbChapter, m.osnbVerse, lang);
        if (w4w.length > 0) word4word[m.displayVerse] = w4w;
        const refs = await getReferences(bookId, m.osnbChapter, m.osnbVerse, lang);
        if (refs.length > 0) references[m.displayVerse] = refs;
      }

      let secondaryVerses: { verse: number; text: string }[] | undefined;
      if (secondary && secondary !== 'original' && secondary !== bible) {
        const secVerses: { verse: number; text: string }[] = [];
        for (const m of mapped) {
          const sv = await getVerse(bookId, m.osnbChapter, m.osnbVerse, secondary);
          if (sv) secVerses.push({ verse: m.displayVerse, text: sv.text });
        }
        if (secVerses.length > 0) secondaryVerses = secVerses;
      }

      // Kapittelmetadata bruker osnb-kapittelet (primærinnholdet).
      const meta = await chapterMeta(bookId, chapter, mainOsnbChapter(mapped, chapter));

      return c.json(
        {
          bookId,
          chapter,
          bible,
          mapping,
          verses,
          originalVerses,
          ...(secondaryVerses && { secondaryVerses }),
          word4word,
          references,
          ...meta,
          cachedAt: Date.now(),
        },
        200,
        NO_CACHE,
      );
    }

    // Standardsti: ingen mapping, direkte osnb-nummerering.
    const verses = await getVerses(bookId, chapter, bible);
    if (verses.length === 0) return c.json({ error: 'Chapter not found' }, 404);

    const originalVersesRaw = await getOriginalVerses(bookId, chapter);
    const originalVerses = originalVersesRaw.map((v) => ({ verse: v.verse, text: v.text }));

    let secondaryVerses: { verse: number; text: string }[] | undefined;
    if (secondary && secondary !== 'original' && secondary !== bible) {
      const secondaryRaw = await getVerses(bookId, chapter, secondary);
      if (secondaryRaw.length > 0) {
        secondaryVerses = secondaryRaw.map((v) => ({ verse: v.verse, text: v.text }));
      }
    }

    // Per KAPITTEL, ikke per vers (#19, samme som lesesiden): to spørringer i
    // stedet for to per vers. Offline-nedlastingen (#136) henter alle 1189
    // kapitlene, og per vers var det over 60 000 rundturer.
    const [w4wByVerse, refsByVerse] = await Promise.all([
      getOriginalWord4WordByVerse(bookId, chapter, lang),
      getReferencesByVerse(bookId, chapter, lang),
    ]);
    const word4word: Record<number, unknown[]> = {};
    const references: Record<number, unknown[]> = {};
    for (const verse of verses) {
      const w4w = w4wByVerse.get(verse.verse);
      if (w4w && w4w.length > 0) word4word[verse.verse] = w4w;
      const refs = refsByVerse.get(verse.verse);
      if (refs && refs.length > 0) references[verse.verse] = refs;
    }

    const meta = await chapterMeta(bookId, chapter, chapter);

    return c.json(
      {
        bookId,
        chapter,
        bible,
        verses,
        originalVerses,
        ...(secondaryVerses && { secondaryVerses }),
        word4word,
        references,
        ...meta,
        cachedAt: Date.now(),
      },
      200,
      NO_CACHE,
    );
  } catch (error) {
    return internFeil(c, 'Error fetching chapter', error);
  }
});

export default r;
