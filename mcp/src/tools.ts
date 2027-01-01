// The tools a model gets. Each one answers a question a READER asks — "what does
// John 3:16 say, and in the Greek?", "where does the Bible talk about
// forgiveness?", "who was Tamar?" — not one per REST endpoint.
//
// All data comes from the getters in `src/lib/bible.ts`, the same ones the site
// renders from, so an answer here is the page there. Every answer ends with the
// address of that page. Where a text comes from and its licence is given where
// the MCP describes an edition (list_editions), with a link to its page — not in
// each answer (#206), as on the site, where it stands on the edition's page.

import type { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { z } from 'zod';
import {
  defaultBibleForLanguage,
  getBibleEditionById,
  getBibleEditions,
  getBookSummary,
  getChapterContext,
  getChapterSummary,
  getDailyVerse,
  getGospelParallelById,
  getGospelParallelsForChapter,
  getDictionaryArticle,
  getImportantWords,
  getOriginalVerses,
  getOriginalWord4WordByVerse,
  getPersonData,
  getPersonsByChapter,
  getPropheciesForChapter,
  getProphecyById,
  getReferencesByVerse,
  getStoriesByChapter,
  getStoryBySlug,
  getThemeByName,
  getThemesByChapter,
  getTimelineEventsForChapter,
  originalBibleId,
  searchGospelParallels,
  searchOriginalWord,
  searchPersons,
  searchProphecies,
  searchStories,
  searchThemes,
  searchTimelineEvents,
  themeTitle,
  type StoryData,
  type ThemeData,
} from '../../src/lib/bible.ts';
import { bookName, getBookInfoById as bookById } from '../../src/lib/books-data.ts';
import { EDITION_LABELS, IMPORTED_BIBLES, editionList, editionsByKind, type ImportedBible } from '../../src/lib/editions.ts';
import { PERSON_ID_ALIASES } from '../../src/lib/person-id-aliases.ts';
import { getAvailableMappings } from '../../src/lib/verse-mapper.ts';
import { getCommentaryForChapter } from '../../src/lib/commentary-data.ts';
import { commentaryMarkdown } from '../../src/lib/commentary.ts';
import { findReferences } from './find-references.ts';
import { chapterUrl, pageUrl } from './links.ts';
import { parseReferences } from './reference.ts';
import { searchVerseText } from './search.ts';
import {
  failure,
  inMapping,
  label,
  language,
  MAX_VERSES,
  parsed,
  passageAt,
  passageLabel,
  labelMapping,
  mapping,
  numberedAs,
  creditLine,
  passageVerses,
  resolveMapping,
  plain,
  prophecyRefLabel,
  quote,
  quoteEdition,
  READ_ONLY,
  READABLE,
  reference,
  refLabel,
  text,
  toOsnb,
} from './answer.ts';

/** Word-by-word is ~15 lines per verse; past this the answer drowns the model. */
const MAX_WORD_BY_WORD_VERSES = 20;
const MAX_CROSS_REFERENCE_VERSES = 50;
const MAX_PEOPLE = 20;
/** Verses check_references quotes per reference; the rest is a count. */
const MAX_CHECK_VERSES_PER_REFERENCE = 10;
/**
 * Characters check_references reads in one call. The CLI splits a longer file
 * by lines. At three bytes a character it still fits the 64 KB request body.
 */
export const MAX_CHECK_TEXT = 20_000;

const limit = z.number().int().min(1).max(100).default(20).describe('Most verses to return, 1-100. Default: 20.');
const offset = z
  .number()
  .int()
  .min(0)
  .default(0)
  .describe('How many verses to skip, for the next page: pass the offset the previous answer names. Default: 0.');

/** One reference check_references found, in its structured answer. */
const checkedReference = z.object({
  line: z.number().describe('Line the reference stands on, counted from first_line.'),
  column: z.number().describe('Column where the reference starts, from 1.'),
  written: z.string().describe('The reference as it is written in the text.'),
  reference: z.string().optional().describe('The passage it points at, written out; absent when it could not be read.'),
  url: z.string().optional().describe('The chapter on bible.flogvit.com.'),
  problem: z.string().optional().describe('Why the reference does not exist, e.g. a verse past the end of the chapter.'),
});

function firstSentence(s: string): string {
  const m = s.match(/^.{20,240}?[.!?](?=\s|$)/s);
  return m ? m[0] : s.slice(0, 240);
}


// --- tools ---

export function registerTools(server: McpServer): void {
  server.registerTool(
    'list_editions',
    {
      title: 'List Bible editions',
      description:
        `The Bible editions available, with language and licence: ${editionsByKind()}`,
      inputSchema: {},
      annotations: READ_ONLY,
    },
    async () => {
      const lines: string[] = [];
      for (const e of await getBibleEditions()) {
        const full = await getBibleEditionById(e.id);
        // free-bible's meta has no English name for some editions (#244): use
        // the label the site shows, then the native name, never «null».
        const name = e.name_en ?? EDITION_LABELS[e.id as ImportedBible] ?? e.name_native ?? e.id;
        lines.push(
          `- **${e.id}** — ${name}${e.name_native && e.name_native !== name ? ` (${e.name_native})` : ''}; language ${e.lang_iso639_1}; ${e.philosophy === 'source_text' ? 'source text' : 'translation'}; licence ${e.license_spdx ?? e.license_name}.` +
            // The credit from `credits`, never our internal statement; a harvested
            // edition without credits shows its publisher's own licence notice.
            (full?.license?.credits?.length
              ? `\n  ${creditLine(full.license)}`
              : full?.license?.statement
                ? `\n  ${full.license.statement}`
                : '') +
            `\n  ${pageUrl('en', `/oversettelser/${e.id}`)}`,
        );
      }
      return text(lines.join('\n'));
    },
  );

  server.registerTool(
    'list_verse_mappings',
    {
      title: 'List verse numberings',
      description:
        "The verse numberings (KVN mappings) the tools can read references in and number answers in, for the mapping argument of get_passage, get_original_text, get_cross_references, check_references and others. Bible editions number some verses differently — whether a psalm heading is a verse, where a chapter breaks — and a reference copied from one edition can point at another verse in the site's own numbering (osnb). Find the id by the edition's name or language, e.g. \"king james\", \"dnb2024\", \"german\", \"swahili\".",
      inputSchema: {
        query: z
          .string()
          .min(2)
          .optional()
          .describe('Words the id or the name must contain, e.g. "king james", "dnb", "nynorsk", "german", "spanish". Default: none, which lists the named numberings and then every id.'),
      },
      annotations: READ_ONLY,
    },
    async ({ query }) => {
      // Every numbering in the catalogue, also those the site has no name for.
      const all = getAvailableMappings();
      const row = (m: (typeof all)[number]) => `- **${m.id}**${m.displayName !== m.id ? ` — ${m.displayName} (short name ${m.shortname})` : ''}`;
      if (query) {
        const words = query.toLowerCase().split(/\s+/).filter(Boolean);
        const hits = all.filter((m) => words.every((w) => `${m.id} ${m.displayName} ${m.shortname}`.toLowerCase().replace(/_/g, ' ').includes(w)));
        if (hits.length === 0) return text(`No verse numbering matches "${query}". Call without query for every id.`);
        return text(`${hits.length} verse numberings match "${query}":\n\n${hits.map(row).join('\n')}`);
      }
      const named = all.filter((m) => m.displayName !== m.id);
      return text(
        `${all.length} verse numberings. osnb is the site's own (Hebrew and Greek numbering) and the default.\n\n## With a name\n${named.map(row).join('\n')}\n\n## Every id\n${all.map((m) => m.id).join(', ')}`,
      );
    },
  );

  server.registerTool(
    'get_passage',
    {
      title: 'Read a Bible passage',
      description:
        'Returns the text of one or more passages, side by side in the requested editions, with a link to the chapter on bible.flogvit.com. Use include_notes for the translators\' footnotes (translation choices, Greek/Hebrew linguistics, textual criticism, history, theology) and alternative renderings.',
      inputSchema: {
        reference,
        editions: z
          .array(z.enum(IMPORTED_BIBLES))
          .min(1)
          .max(5)
          .optional()
          .describe(
            `Editions to show side by side, 1-5 of: ${editionList(IMPORTED_BIBLES)}. Default: the edition for \`language\`.`,
          ),
        include_notes: z
          .boolean()
          .default(false)
          .describe("true adds the translators' footnotes and alternative renderings under each verse. Default: false."),
        mapping,
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ reference, editions, include_notes, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const p = parsed(reference, numbering.id);
      if (p.error) return p.error;
      const chosen = editions ?? [await defaultBibleForLanguage(language)];

      const blocks: string[] = [];
      let remaining = MAX_VERSES;
      for (const passage of p.passages) {
        const parts = [`## ${passageLabel(passage, language)}`];
        let shown = 0;
        for (const bible of chosen) {
          const verses = (await passageVerses(passage, bible, numbering.id)).slice(0, remaining);
          // The link goes to the chapter on the site, which is numbered in osnb.
          if (parts.length === 1 && verses[0]) parts[0] += `\n${chapterUrl(passage.book, verses[0].osnbChapter, language, verses[0].osnbVerse, chosen[0])}`;
          shown = Math.max(shown, verses.length);
          if (verses.length === 0) {
            parts.push(`**${bible}**: no text for this passage${bible === 'tanach' || bible === 'sblgnt' ? ' (tanach covers the Old Testament, sblgnt the New)' : ''}.`);
            continue;
          }
          const lines = verses.map((v) => {
            let line = `${passage.endChapter !== passage.chapter ? `${v.chapter}:` : ''}${v.verse} ${v.text}`;
            if (include_notes) {
              for (const f of v.footnotes ?? []) line += `\n   - note${f.source ? ` (${f.source})` : ''}: ${f.text}`;
              for (const alt of v.versions ?? []) line += `\n   - alternative: "${alt.text}" — ${alt.explanation}`;
            }
            return line;
          });
          parts.push(`**${bible}**\n${lines.join('\n')}`);
        }
        blocks.push(parts.join('\n\n'));
        remaining -= shown;
        if (remaining <= 0) {
          blocks.push(`(Stopped at ${MAX_VERSES} verses. Ask for a shorter passage to read further.)`);
          break;
        }
      }
      return text(blocks.join('\n\n') + p.notes + numberedAs(numbering.id));
    },
  );

  server.registerTool(
    'search_bible',
    {
      title: 'Search the Bible text',
      description:
        'Finds verses containing ALL the given words in one edition. A word matches from its start, so a stem finds its forms ("forgiv" finds forgive, forgiven, forgiveness). Put a phrase in double quotes to match it exactly. Search an edition in the language of the words, e.g. osen or kjv for English, osnb/osnn for Norwegian, sblgnt/tanach for Greek/Hebrew spellings.',
      inputSchema: {
        query: z.string().min(2).describe('Words to find, e.g. `forgiv sins` or `"love one another"`.'),
        edition: z
          .enum(IMPORTED_BIBLES)
          .default('osen')
          .describe(`Edition to search, in the language of the words: ${editionList(IMPORTED_BIBLES)}. Default: osen.`),
        book: z.string().optional().describe('Limit to one book, by name or abbreviation in any language, e.g. "John", "Joh" or "Sal". Default: the whole Bible.'),
        testament: z.enum(['OT', 'NT']).optional().describe('Limit to the Old (OT) or New (NT) Testament. Ignored when book is given. Default: both.'),
        limit,
        offset,
        mapping: labelMapping,
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ query, edition, book, testament, limit, offset, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      let range = testament === 'OT' ? { from: 1, to: 39 } : testament === 'NT' ? { from: 40, to: 66 } : { from: 1, to: 66 };
      if (book) {
        const found = parseReferences(`${book} 1`).passages[0]?.book;
        if (!found) return failure(`Unknown book "${book}".`);
        range = { from: found.id, to: found.id };
      }
      const { hits, total } = await searchVerseText(query, edition, range, limit, offset);
      if (total === 0) return text(`No verses in ${edition} contain all of: ${query}`);
      const lines = hits.map((h) => {
        const b = bookById(h.book_id)!;
        return `- **${refLabel(b.id, h.chapter, h.verse, h.verse, language, numbering.id)}** ${h.text}\n  ${chapterUrl(b, h.chapter, language, h.verse, edition)}`;
      });
      const more = offset + hits.length < total ? `\n\n${total - offset - hits.length} more — call again with offset ${offset + hits.length}.` : '';
      return text(`${total} verses in ${edition}, showing ${offset + 1}-${offset + hits.length}:\n\n${lines.join('\n')}${more}${numberedAs(numbering.id)}`);
    },
  );

  server.registerTool(
    'get_original_text',
    {
      title: 'Hebrew or Greek source text',
      description:
        'The Hebrew (Old Testament, Leningrad Codex) or Greek (New Testament, SBLGNT) text of a passage, optionally word by word with an explanation of each word. The word explanations are written in Norwegian; translate them for the user when needed.',
      inputSchema: {
        reference,
        word_by_word: z
          .boolean()
          .default(true)
          .describe(`true lists every word with pronunciation and explanation (at most ${MAX_WORD_BY_WORD_VERSES} verses); false gives the text alone (at most ${MAX_VERSES} verses). Default: true.`),
        mapping,
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ reference, word_by_word, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const p = parsed(reference, numbering.id);
      if (p.error) return p.error;
      const max = word_by_word ? MAX_WORD_BY_WORD_VERSES : MAX_VERSES;
      const blocks: string[] = [];
      const used = new Set<string>();
      let count = 0;

      outer: for (const passage of p.passages) {
        const bible = originalBibleId(passage.book.id);
        used.add(bible);
        // The verses are found in osnb (or through the mapping), and the source
        // text and its words are looked up where each one stands in osnb.
        const shown = await passageVerses(passage, 'osnb', numbering.id);
        const first = shown[0];
        const lines: string[] = [`## ${passageLabel(passage, language)} (${bible})${first ? `\n${chapterUrl(passage.book, first.osnbChapter, language, first.osnbVerse)}` : ''}`];
        const originals = new Map<number, Map<number, string>>();
        const words = new Map<number, Awaited<ReturnType<typeof getOriginalWord4WordByVerse>>>();
        for (const v of shown) {
          if (!originals.has(v.osnbChapter)) {
            originals.set(v.osnbChapter, new Map((await getOriginalVerses(passage.book.id, v.osnbChapter)).map((o) => [o.verse, o.text])));
            if (word_by_word) words.set(v.osnbChapter, await getOriginalWord4WordByVerse(passage.book.id, v.osnbChapter, 'nb'));
          }
          const original = originals.get(v.osnbChapter)!.get(v.osnbVerse);
          if (!original) continue;
          if (count++ >= max) {
            blocks.push(lines.join('\n'));
            blocks.push(`(Stopped at ${max} verses${word_by_word ? ' with word_by_word' : ''}. Ask for a shorter passage, or set word_by_word to false.)`);
            break outer;
          }
          lines.push(`\n${v.chapter}:${v.verse} ${original}`);
          for (const w of words.get(v.osnbChapter)?.get(v.osnbVerse) ?? []) {
            lines.push(`   - ${w.word}${w.pronunciation ? ` [${w.pronunciation}]` : ''}${w.explanation ? `: ${w.explanation}` : ''}`);
          }
        }
        blocks.push(lines.join('\n'));
      }
      return text(blocks.join('\n\n') + p.notes + numberedAs(numbering.id));
    },
  );

  server.registerTool(
    'search_original_word',
    {
      title: 'Find a Hebrew or Greek word',
      description:
        'Finds every verse where a Hebrew or Greek word occurs, ignoring accents and cantillation (e.g. ἀγάπη, λόγος, חֶסֶד). Returns the source text and the translation side by side.',
      inputSchema: {
        word: z.string().min(1).describe('The word in Hebrew or Greek script, with or without accents and vowel points, e.g. "ἀγάπη" or "חסד".'),
        edition: z
          .enum(READABLE)
          .default('osen')
          .describe(`Translation to show next to the source text: ${editionList(READABLE)}. Default: osen.`),
        limit,
        offset,
        mapping: labelMapping,
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ word, edition, limit, offset, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const r = await searchOriginalWord(word, limit, offset, edition);
      if (r.total === 0) return text(`"${word}" does not occur in the ${r.language === 'hebrew' ? 'Hebrew' : 'Greek'} text.`);
      const lines = r.results.map((h) => {
        const b = bookById(h.book_id)!;
        return `- **${refLabel(b.id, h.chapter, h.verse, h.verse, language, numbering.id)}** ${h.original_text}\n  ${h.text}\n  ${chapterUrl(b, h.chapter, language, h.verse, edition)}`;
      });
      const more = r.hasMore ? `\n\nMore — call again with offset ${offset + r.results.length}.` : '';
      return text(
        `${r.total} verses with ${r.matchingWords.join(', ')} (${r.language}), showing ${offset + 1}-${offset + r.results.length}:\n\n${lines.join('\n')}${more}${numberedAs(numbering.id)}`,
      );
    },
  );

  server.registerTool(
    'get_cross_references',
    {
      title: 'Cross-references',
      description:
        'Other passages that relate to each verse of a passage, with a short note on how. Read them with get_passage (several references in one call, separated by ";").',
      inputSchema: { reference, mapping, language },
      annotations: READ_ONLY,
    },
    async ({ reference, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const p = parsed(reference, numbering.id);
      if (p.error) return p.error;
      const blocks: string[] = [];
      let count = 0;
      outer: for (const passage of p.passages) {
        // The references are stored by osnb verse; each is shown under the
        // verse as numbered, and its target in the same numbering.
        const byChapter = new Map<number, Awaited<ReturnType<typeof getReferencesByVerse>>>();
        for (const v of await passageVerses(passage, 'osnb', numbering.id)) {
          if (!byChapter.has(v.osnbChapter)) byChapter.set(v.osnbChapter, await getReferencesByVerse(passage.book.id, v.osnbChapter, language));
          const refs = byChapter.get(v.osnbChapter)!.get(v.osnbVerse) ?? [];
          if (refs.length === 0) continue;
          if (count++ >= MAX_CROSS_REFERENCE_VERSES) break outer;
          const items = refs.map(
            (r) => `   - ${refLabel(r.to_book_id, r.to_chapter, r.to_verse_start, r.to_verse_end, language, numbering.id)}${r.description ? `: ${r.description}` : ''}`,
          );
          blocks.push(`**${label(passage.book, v.chapter, v.verse, v.chapter, v.verse, language)}**\n${items.join('\n')}`);
        }
      }
      if (blocks.length === 0) return text(`No cross-references recorded for ${reference}.`);
      return text(blocks.join('\n\n') + p.notes + numberedAs(numbering.id));
    },
  );

  server.registerTool(
    'get_chapter_study',
    {
      title: 'Study notes for a chapter',
      description:
        'Everything bible.flogvit.com has about one chapter: summary, historical context, key words, the people in it, themes, stories, prophecies, gospel parallels, timeline events and Bible commentaries (Matthew Henry first). Give a chapter ("Rom 8"); verses are ignored.',
      inputSchema: { reference, mapping, language },
      annotations: READ_ONLY,
    },
    async ({ reference, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const p = parsed(reference, numbering.id);
      if (p.error) return p.error;
      const asked = p.passages[0]!;
      const [osnb] = await toOsnb([{ ...asked, verseStart: null, verseEnd: null, endChapter: asked.chapter }], numbering.id);
      if (!osnb) return text(`${passageLabel(asked, language)} has no verses in the ${numbering.id} numbering.`);
      const { book, chapter } = osnb;
      const id = book.id;
      const lang = language;

      const [summary, context, words, persons, themes, stories, prophecies, parallels, timeline, commentary] = [
        await getChapterSummary(id, chapter, lang),
        await getChapterContext(id, chapter, lang),
        await getImportantWords(id, chapter, lang),
        await getPersonsByChapter(id, chapter, lang),
        await getThemesByChapter(id, chapter, lang),
        await getStoriesByChapter(id, chapter, lang),
        await getPropheciesForChapter(id, chapter, lang),
        await getGospelParallelsForChapter(id, chapter, lang),
        await getTimelineEventsForChapter(id, chapter, lang),
        await getCommentaryForChapter(id, chapter, lang),
      ];

      const heading = label(book, asked.chapter, null, asked.chapter, null, lang);
      const s: string[] = [`# ${heading}${numbering.id && asked.chapter !== chapter ? ` (chapter ${chapter} in osnb, the numbering the notes are written for)` : ''}\n${chapterUrl(book, chapter, lang)}`];
      if (summary) s.push(`## Summary\n${summary}`);
      if (context) s.push(`## Context\n${context}`);
      if (words.length) s.push(`## Key words\n${words.map((w) => `- **${w.word}**: ${w.explanation}${w.article ? ` [word id: ${w.article.id}]` : ''}${w.person ? ` [person id: ${w.person.id}]` : ''}`).join('\n')}`);
      if (persons.length) {
        s.push(`## People (details: get_person with the id)\n${persons.map((x) => `- ${x.name} — ${x.title} [id: ${x.id}]`).join('\n')}`);
      }
      if (stories.length) s.push(`## Stories\n${stories.map((x) => `- ${x.title}: ${x.description} [story id: ${x.slug}]`).join('\n')}`);
      if (themes.length) s.push(`## Themes\n${themes.map((x) => `- ${x.title}${x.introduction ? `: ${x.introduction}` : ''} [theme id: ${x.name}]`).join('\n')}`);
      if (prophecies.length) {
        s.push(
          `## Prophecies\n${prophecies
            .map((x) => `- ${x.title}: ${prophecyRefLabel(x.prophecy, lang, numbering.id)} → ${x.fulfillments.map((f) => prophecyRefLabel(f, lang, numbering.id)).join(', ')}${x.explanation ? ` — ${x.explanation}` : ''}`)
            .join('\n')}`,
        );
      }
      if (parallels.length) {
        s.push(
          `## Gospel parallels\n${parallels
            .map((x) => `- ${x.title}: ${Object.values(x.passages ?? {}).map((g) => refLabel(g.book_id, g.chapter, g.verse_start, g.verse_end, lang, numbering.id)).join(' | ')}`)
            .join('\n')}`,
        );
      }
      if (timeline.length) {
        s.push(`## Timeline\n${timeline.map((x) => `- ${x.year_display ?? ''} ${x.title}${x.description ? `: ${x.description}` : ''}`.trim()).join('\n')}`);
      }
      // Bibelkommentarene (#269): seksjon for seksjon på leserens språk, med
      // verk, lisens og hvem som oversatte. Kildens avsnitt står på siden, ikke
      // her: dobbel tekst ville gjort svaret dobbelt så langt for ingenting.
      for (const c of commentary) {
        const where = (at: { chapter: number; verse: number }) => (at.chapter === chapter ? `${at.verse}` : `${at.chapter}:${at.verse}`);
        const note = c.sourceOnly
          ? ` Not yet translated into ${lang}; the original (${c.work.sourceLanguage}) is shown.`
          : c.language !== c.work.sourceLanguage
            ? ` That is the original. The translation from ${c.work.sourceLanguage} is made by the free-bible project (https://github.com/flogvit/free-bible) and is under the MIT licence; the page has the original a click away.`
            : '';
        const head = [
          `## Commentary: ${c.work.title}${c.work.author ? ` (${c.work.author}${c.work.written ? `, ${c.work.written}` : ''})` : ''}`,
          `Licence: ${c.work.license}.${note}`,
        ];
        // Bokas innledning (forordet i 1 Mos) står for seg, aldri under en versrekke (#286).
        const body = [...(c.bookIntro ? [c.bookIntro] : []), ...c.sections].map((x) => {
          const range =
            x.id === 'book' ? 'Introduction to the book' : x.from.verse === 0 && x.to.verse === 0 ? 'Introduction' : `Verses ${where(x.from)}–${where(x.to)}`;
          const models = x.models?.length ? `\n_Translated in free-bible with ${x.models.join(', ')}._` : '';
          return `### ${range}\n${x.paragraphs.map(commentaryMarkdown).join('\n\n')}${models}`;
        });
        s.push([...head, ...body].join('\n\n'));
      }
      if (s.length === 1) s.push('No study notes for this chapter yet.');
      return text(s.join('\n\n') + numberedAs(numbering.id));
    },
  );

  server.registerTool(
    'get_book_overview',
    {
      title: 'Introduction to a book',
      description: 'An introduction to a whole book of the Bible: author, date, audience, structure and main themes.',
      inputSchema: { book: z.string().describe('Book name in any language, e.g. "Romans", "Rom", "Romerbrevet".'), language },
      annotations: READ_ONLY,
    },
    async ({ book, language }) => {
      const found = parseReferences(`${book} 1`).passages[0]?.book;
      if (!found) return failure(`Unknown book "${book}".`);
      const summary = await getBookSummary(found.id, language);
      return text(`${summary ?? `# ${bookName(found, language)}\n\nNo introduction for this book yet.`}\n\n${found.chapters} chapters. ${chapterUrl(found, 1, language)}`);
    },
  );

  server.registerTool(
    'search_people',
    {
      title: 'Find people in the Bible',
      description: 'Finds people by name or by what is said about them ("king Judah", "prophetess"). Returns ids for get_person.',
      inputSchema: {
        query: z.string().min(2).describe('A name or words about the person, at least 2 characters, e.g. "Tamar", "king of Judah", "prophetess".'),
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ query, language }) => {
      // The search also matches the biography text, so a name hit goes first:
      // «tamar» is Tamar before it is everyone whose story mentions her.
      const q = query.toLowerCase();
      const hits = (await searchPersons(query, language))
        .map((x) => ({ x, byName: x.name.toLowerCase().includes(q) || x.id.includes(q) }))
        .sort((a, b) => Number(b.byName) - Number(a.byName))
        .slice(0, MAX_PEOPLE)
        .map(({ x }) => x);
      if (hits.length === 0) return text(`No people match "${query}".`);
      return text(hits.map((x) => `- **${x.name}** — ${x.title} (${x.era}) [id: ${x.id}]\n  ${firstSentence(x.summary)}`).join('\n'));
    },
  );

  server.registerTool(
    'get_person',
    {
      title: 'A person in the Bible',
      description: 'One person, or a group such as the apostles or the Pharisees: summary, family or members, related people and key events with the passages where they happen.',
      inputSchema: { id: z.string().describe('Person id from search_people or get_chapter_study, e.g. "tamar-juda".'), mapping: labelMapping, language },
      annotations: READ_ONLY,
    },
    async ({ id, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const x = await getPersonData(PERSON_ID_ALIASES[id] ?? id, language);
      if (!x) return failure(`No person with id "${id}". Use search_people to find the id.`);
      const verseRefs = (refs: { bookId: number; chapter: number; verse?: number; verses?: number[] }[]) =>
        refs
          .map((r) => {
            const vs = r.verses ?? (r.verse ? [r.verse] : []);
            return vs.length ? refLabel(r.bookId, r.chapter, Math.min(...vs), Math.max(...vs), language, numbering.id) : refLabel(r.bookId, r.chapter, 1, 1, language).replace(/:1$/, '');
          })
          .join(', ');
      const f = x.family ?? {};
      const family = [
        f.father && `father: ${f.father}`,
        f.mother && `mother: ${f.mother}`,
        f.spouse && `spouse: ${f.spouse}`,
        f.siblings?.length && `siblings: ${f.siblings.join(', ')}`,
        f.children?.length && `children: ${f.children.join(', ')}`,
      ].filter(Boolean);
      const s = [
        `# ${x.name} — ${x.title}\n${pageUrl(language, `/personer/${x.id}`)}`,
        [
          x.kind ? `Kind: ${x.kind}.` : '',
          !x.kind || x.kind === 'group' ? `Era: ${x.era}${x.lifespan ? `, ${x.lifespan}` : ''}.` : '',
          x.roles.length ? `Roles: ${x.roles.join(', ')}.` : '',
        ].filter(Boolean).join(' '),
        x.summary,
      ];
      if (family.length) s.push(`## Family (person ids)\n${family.join('\n')}`);
      if (x.members?.length) s.push(`## Members known by name (person ids)\n${x.members.join(', ')}`);
      if (x.relatedPersons?.length) s.push(`## Related (person ids)\n${x.relatedPersons.join(', ')}`);
      if (x.keyEvents?.length) s.push(`## Key events\n${x.keyEvents.map((e) => `- **${e.title}** (${verseRefs(e.verses)}): ${e.description}`).join('\n')}`);
      if (x.article?.length) s.push(`## The whole story\n${x.article.map((part) => `### ${part.title} (${verseRefs(part.verses)})\n${part.text}`).join('\n\n')}`);
      return text(s.join('\n\n') + numberedAs(numbering.id));
    },
  );

  server.registerTool(
    'search_topics',
    {
      title: 'Find stories, themes and prophecies',
      description:
        'Searches the study material: Bible stories (e.g. "prodigal son"), themes (e.g. "forgiveness"), prophecies and their fulfilment, gospel parallels and timeline events. Returns ids for get_topic.',
      inputSchema: {
        query: z.string().min(2).describe('Words to look for in titles and descriptions, at least 2 characters, e.g. "prodigal son", "forgiveness", "exodus".'),
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ query, language }) => {
      const [stories, themes, prophecies, parallels, timeline] = [
        await searchStories(query, language),
        await searchThemes(query, language),
        await searchProphecies(query, language),
        await searchGospelParallels(query, language),
        await searchTimelineEvents(query, language),
      ];
      const s: string[] = [];
      if (stories.length) s.push(`## Stories\n${stories.slice(0, 15).map((x) => `- ${x.title}${x.description ? `: ${x.description}` : ''} [kind: story, id: ${x.slug}]`).join('\n')}`);
      if (themes.length) s.push(`## Themes\n${themes.slice(0, 15).map((x) => `- ${themeTitle(x)} [kind: theme, id: ${x.name}]`).join('\n')}`);
      if (prophecies.length) s.push(`## Prophecies\n${prophecies.slice(0, 15).map((x) => `- ${x.title} (${x.category_name}) [kind: prophecy, id: ${x.id}]`).join('\n')}`);
      if (parallels.length) s.push(`## Gospel parallels\n${parallels.slice(0, 15).map((x) => `- ${x.title} (${x.section_name}) [kind: parallel, id: ${x.id}]`).join('\n')}`);
      if (timeline.length) s.push(`## Timeline\n${timeline.slice(0, 15).map((x) => `- ${x.year_display ?? ''} ${x.title}${x.description ? `: ${x.description}` : ''}`.trim()).join('\n')}`);
      return text(s.length ? s.join('\n\n') : `Nothing matches "${query}". Try fewer or shorter words.`);
    },
  );

  server.registerTool(
    'get_topic',
    {
      title: 'A story, theme, prophecy or gospel parallel',
      description: 'The full entry for an id from search_topics or get_chapter_study, with the passages it is built on.',
      inputSchema: {
        kind: z
          .enum(['story', 'theme', 'prophecy', 'parallel', 'word'])
          .describe('What the id names: story (a Bible story), theme, prophecy (with its fulfilment) parallel (a gospel parallel) or word (an article of the Bible dictionary, so far in Norwegian only). search_topics gives it next to each id, and get_chapter_study the word ids.'),
        id: z.string().describe('The id search_topics or get_chapter_study gives, e.g. "den-fortapte-sonn" for a story or "david" for a theme.'),
        mapping: labelMapping,
        language,
      },
      annotations: READ_ONLY,
    },
    async ({ kind, id, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const missing = failure(`No ${kind} with id "${id}". Use search_topics to find the id.`);
      if (kind === 'story') {
        const row = await getStoryBySlug(id, language);
        if (!row) return missing;
        const data = JSON.parse(row.content) as StoryData;
        const refs = data.references.map((r) => {
          const at = passageAt(r.bookId, r.startChapter, r.startVerse, r.endChapter, r.endVerse);
          return at ? passageLabel(inMapping(at, numbering.id), language) : '';
        });
        return text(`# ${data.title}\n${pageUrl(language, `/historier/${row.slug}`)}\n\n${data.description}\n\nPassages: ${refs.join('; ')}${numberedAs(numbering.id)}`);
      }
      if (kind === 'word') {
        const article = await getDictionaryArticle(id, language);
        if (!article) return missing;
        const { data } = article;
        const original = data.original.map((o) => `- ${o.word} (${o.sound}, ${o.language}, ${o.strongs}): ${o.meaning}`);
        const parts = data.sections.map((s) => `## ${s.title}\n${s.description ?? ''}\nPassages: ${s.verses.map((v) => refLabel(v.bookId, v.chapter, Math.min(...v.verses!), Math.max(...v.verses!), language, numbering.id)).join('; ')}`);
        return text(`# ${data.title}\n${pageUrl(language, `/viktige-ord/${id}`)}\n\n${data.introduction}\n\n${original.join('\n')}\n\n${parts.join('\n\n')}${numberedAs(numbering.id)}`);
      }
      if (kind === 'theme') {
        const row = await getThemeByName(id, language);
        if (!row) return missing;
        let data: ThemeData;
        try {
          data = JSON.parse(row.content) as ThemeData;
        } catch {
          return text(`# ${themeTitle(row)}\n${pageUrl(language, `/temaer/${row.name}`)}\n\n${row.content}`);
        }
        const sections = data.sections.map((sec) => {
          const refs = sec.verses.map((v) => {
            const vs = v.verses ?? (v.verse ? [v.verse] : []);
            return vs.length ? refLabel(v.bookId, v.chapter, Math.min(...vs), Math.max(...vs), language, numbering.id) : '';
          });
          return `## ${sec.title}\n${sec.description ?? ''}\nPassages: ${refs.filter(Boolean).join('; ')}`;
        });
        return text(`# ${data.title}\n${pageUrl(language, `/temaer/${row.name}`)}\n\n${data.introduction ?? ''}\n\n${sections.join('\n\n')}${numberedAs(numbering.id)}`);
      }
      if (kind === 'prophecy') {
        const x = await getProphecyById(id, language);
        if (!x) return missing;
        return text(
          `# ${x.title}\n${pageUrl(language, '/profetier')}\n\nProphecy: ${prophecyRefLabel(x.prophecy, language, numbering.id)}\nFulfilment: ${x.fulfillments.map((f) => prophecyRefLabel(f, language, numbering.id)).join('; ')}\n\n${x.explanation ?? ''}${numberedAs(numbering.id)}`,
        );
      }
      const x = await getGospelParallelById(id, language);
      if (!x) return missing;
      const passages = Object.values(x.passages ?? {}).map((g) => refLabel(g.book_id, g.chapter, g.verse_start, g.verse_end, language, numbering.id));
      return text(`# ${x.title}\n${pageUrl(language, '/paralleller')}\n\nPassages: ${passages.join('; ')}${x.notes ? `\n\n${x.notes}` : ''}${numberedAs(numbering.id)}`);
    },
  );

  server.registerTool(
    'get_daily_verse',
    {
      title: 'Verse of the day',
      description: "Today's verse on bible.flogvit.com, with a short note.",
      inputSchema: {
        language,
        edition: z
          .enum(READABLE)
          .optional()
          .describe(`Edition to quote the verse from: ${editionList(READABLE)}. Default: the edition for \`language\`.`),
        mapping: labelMapping,
      },
      annotations: READ_ONLY,
    },
    async ({ language, edition, mapping }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const bible = edition ?? (await defaultBibleForLanguage(language));
      const v = await getDailyVerse(bible, language);
      const book = v ? bookById(v.bookId) : undefined;
      if (!v || !book) return text('No verse of the day today.');
      return text(
        `**${refLabel(book.id, v.chapter, v.verseStart, v.verseEnd, language, numbering.id)}** (${bible})\n${v.text}${v.note ? `\n\n${v.note}` : ''}\n\n${chapterUrl(book, v.chapter, language, v.verseStart, bible)}` +
          numberedAs(numbering.id),
      );
    },
  );
  server.registerTool(
    'check_references',
    {
      title: 'Check the Bible references in a text',
      description:
        'Finds every Bible reference in a piece of running text — a sermon, a manuscript, an article — and says for each one where it stands (line and column), whether it exists, and what the verses say, so a quotation can be compared with the text it cites. A reference that points past the end of a chapter or book is reported as a problem. Book names must be capitalised, as in text written for a reader.',
      inputSchema: {
        text: z.string().min(1).max(MAX_CHECK_TEXT).describe(`The text to check, at most ${MAX_CHECK_TEXT} characters. Split a longer text by lines and pass first_line.`),
        first_line: z.number().int().min(1).default(1).describe('Line number of the first line of `text`, when it is a part of a longer file. Default: 1.'),
        edition: quoteEdition,
        include_text: z.boolean().default(true).describe('true quotes the verses each reference points at; false gives only where each reference stands and whether it exists. Default: true.'),
        mapping: z
          .string()
          .min(2)
          .optional()
          .describe(
            'Verse numbering the text cites in, so a reference is checked against that numbering and its verses quoted from it: a mapping id from list_verse_mappings, e.g. "english_kj" or "dnb2024_nb", or a short name such as "kjv". A sermon citing the King James Version has a Malachi 4; osnb does not. Default: osnb.',
          ),
        language,
      },
      outputSchema: {
        references: z.array(checkedReference).describe('Every reference found, in the order it stands in the text.'),
        checked: z.number().describe('How many references were found.'),
        problems: z.number().describe('How many of them do not exist.'),
      },
      annotations: READ_ONLY,
    },
    async ({ text: input, first_line, edition, include_text, mapping, language }) => {
      const numbering = resolveMapping(mapping);
      if (numbering.error) return numbering.error;
      const bible = edition ?? (await defaultBibleForLanguage(language));
      const found = findReferences(input, first_line, language, numbering.id !== null);
      const references: z.infer<typeof checkedReference>[] = [];
      const blocks: string[] = [];
      let remaining = MAX_VERSES;

      for (const f of found) {
        const at = `line ${f.line}, column ${f.column}: ${f.written}`;
        const first = f.passages[0];
        const reference = f.passages.length ? f.passages.map((p) => passageLabel(p, language)).join('; ') : undefined;
        // In another numbering the mapping decides whether the verses exist,
        // and the link goes where the first one stands in osnb.
        let at0 = first ? { chapter: first.chapter, verse: first.verseStart } : null;
        if (numbering.id && !f.problem) {
          for (const p of f.passages) {
            const verses = await passageVerses(p, 'osnb', numbering.id);
            const has = (chapter: number, verse: number | null) => verse === null || verses.some((v) => v.chapter === chapter && v.verse === verse);
            if (verses.length === 0 || !has(p.chapter, p.verseStart) || !has(p.endChapter, p.verseEnd)) {
              f.problem = `${passageLabel(p, language)} does not exist in the ${numbering.id} numbering.`;
              break;
            }
            if (p === first) at0 = { chapter: verses[0]!.osnbChapter, verse: verses[0]!.osnbVerse };
          }
        }
        const url = first && at0 ? chapterUrl(first.book, at0.chapter, language, at0.verse, bible) : undefined;
        references.push({ line: f.line, column: f.column, written: f.written, reference, url, problem: f.problem });
        if (f.problem) {
          blocks.push(`${at} — PROBLEM: ${f.problem}`);
          continue;
        }
        const lines = [`${at} → ${reference}`, `  ${url}`];
        if (include_text && remaining > 0) {
          for (const p of f.passages) {
            const q = await quote(p, bible, Math.min(MAX_CHECK_VERSES_PER_REFERENCE, remaining), language, numbering.id);
            remaining -= q.shown;
            lines.push(...q.lines);
          }
        }
        blocks.push(lines.join('\n'));
      }

      const problems = references.filter((r) => r.problem).length;
      const summary = found.length
        ? `${found.length} Bible references, ${problems} with problems.`
        : 'No Bible references found. Book names must be capitalised ("Joh 3,16", "John 3:16").';
      const body = plain(blocks.join('\n\n')) + (found.length ? numberedAs(numbering.id) : '');
      return {
        content: [...(body ? [{ type: 'text' as const, text: body }] : []), { type: 'text' as const, text: summary }],
        structuredContent: { references, checked: found.length, problems },
      };
    },
  );
}
