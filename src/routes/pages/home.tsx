// The front page (/). The search first, then all 66 books with their chapters
// where the book stands, then the verse of the day and the next church day.
// Everything is server-rendered; home.js adds what is the reader's own (where
// they stopped, their reading plan) and the A–Z order on wide screens.
import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Icon } from '../../views/icons.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { getDailyVerse, getNextDays, getNextReadingTexts } from '../../lib/bible.ts';
import { readingTypeKey } from '../../lib/reading-text-enrich.ts';
import { bookAbbr, bookName, booksData, getBookInfoById, type BookInfo } from '../../lib/books-data.ts';
import { verseRefLabel, verseRefList, verseRefName } from '../../lib/verse-ref-label.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { currentIntlTag, islandStrings, layoutProps, lhref, tCtx, tFor, type MessageKey, type Translator } from '../../lib/i18n.ts';

const r = new Hono<AppEnv>();

/** The columns on a wide screen. A column without a name continues the group before it. */
const COLUMNS: { testament: 'st.ot' | 'st.nt'; columns: { key?: MessageKey; from: number; to: number }[] }[] = [
  {
    testament: 'st.ot',
    columns: [
      { key: 'grp.pentateuch', from: 1, to: 5 },
      { key: 'grp.historical', from: 6, to: 11 },
      { from: 12, to: 17 },
      { key: 'grp.poetic', from: 18, to: 22 },
      { key: 'grp.prophets', from: 23, to: 31 },
      { from: 32, to: 39 },
    ],
  },
  {
    testament: 'st.nt',
    columns: [
      { key: 'grp.gospels', from: 40, to: 44 },
      { key: 'grp.pauline', from: 45, to: 51 },
      { from: 52, to: 57 },
      { key: 'grp.other', from: 58, to: 62 },
      { from: 63, to: 66 },
    ],
  },
];

/** «The Old Testament · Pentateuch» without the testament, which is the heading. */
const groupName = (label: string) => label.slice(label.lastIndexOf('·') + 1).trim();

const EXPLORE: [path: string, key: MessageKey][] = [
  ['/personer', 'nav.persons'],
  ['/tidslinje', 'nav.timeline'],
  ['/historier', 'nav.stories'],
  ['/temaer', 'nav.themes'],
  ['/leseplan', 'home.readingPlans'],
  ['/profetier', 'nav.prophecies'],
  ['/paralleller', 'nav.parallels'],
  ['/tall', 'nav.numbers'],
  ['/oversettelser', 'nav.translations'],
  ['/manuskripter', 'nav.manuscripts'],
];

/** A book: a press opens its chapters where it stands. `name` keeps one open at a time. */
function Book({ book }: { book: BookInfo }) {
  const slug = toUrlSlug(book.short_name);
  const name = bookName(book);
  return (
    <details class="home-book" name="home-book" data-book-id={book.id} data-name={name}>
      <summary>
        <span class="home-book-abbr">{bookAbbr(book)}</span>
        <span class="home-book-name">{name}</span>
      </summary>
      <div class="home-chapters">
        <p class="home-chapters-head" aria-hidden="true">
          {name} <span>{book.chapters}</span>
        </p>
        <ol>
          {Array.from({ length: book.chapters }, (_, i) => (
            <li>
              <a href={lhref(`/${slug}/${i + 1}`)}>{i + 1}</a>
            </li>
          ))}
        </ol>
      </div>
    </details>
  );
}

function Books() {
  const t = tCtx();
  return (
    <div class="home-books" id="home-books">
      {COLUMNS.map(({ testament, columns }) => (
        <section class="home-testament" aria-labelledby={testament}>
          <h2 id={testament}>{t(testament)}</h2>
          <div class="home-cols">
            {columns.map(({ key, from, to }) => (
              <div class="home-col">
                <p class="home-group">{key && groupName(t(key))}</p>
                {booksData
                  .filter((b) => b.id >= from && b.id <= to)
                  .map((b) => (
                    <Book book={b} />
                  ))}
              </div>
            ))}
          </div>
        </section>
      ))}
    </div>
  );
}

interface ChurchDay {
  href: string;
  name: string;
  rows: { href: string; title: string; ref: string }[];
}

/**
 * The next church day: from the lectionary where the language has one, and
 * otherwise (or when it comes first) from the days of the year.
 */
async function nextChurchDay(t: Translator): Promise<{ date: string; setting: string; days: ChurchDay[] } | null> {
  const [texts, year] = await Promise.all([getNextReadingTexts(), getNextDays()]);
  const date = texts[0]?.date;
  if (date && (!year.date || date <= year.date)) {
    const days = texts.map((text) => {
      const href = `/lesetekster/${text.date}`;
      const parts = text.slots.map((slot) => slot.options[0]?.parts ?? []).flat().filter((p) => p.ranges.length > 0);
      return {
        href,
        name: text.name,
        rows: parts.map(({ title, ranges }) => {
          const [first] = ranges;
          return {
            // A reading in several places is only whole on the page of the day.
            href: ranges.length > 1 ? href : verseUrl(getBookInfoById(first!.book_id)?.short_name ?? '', first!.chapter, first!.verse_start, first!.verse_end),
            title: title || t(readingTypeKey(first!.book_id)),
            ref: verseRefList(ranges),
          };
        }),
      };
    });
    return { date, setting: 'showReadingTexts', days };
  }
  if (!year.date) return null;
  const days = year.days.map((day) => ({
    href: `/dager/${day.id}`,
    name: day.name,
    rows: (day.references ?? [])
      .filter((ref) => ref.relevance === 'primary')
      .map((ref) => ({
        href: verseUrl(getBookInfoById(ref.bookId)?.short_name ?? '', ref.chapterId, ref.fromVerseId, ref.toVerseId),
        title: '',
        ref: verseRefName(ref.bookId, ref.chapterId, ref.fromVerseId, ref.toVerseId),
      })),
  }));
  return { date: year.date, setting: 'showTodaysDay', days };
}

const longDate = (date: string) =>
  new Intl.DateTimeFormat(currentIntlTag(), { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** The strings home.js builds DOM with. The server translates, the island fills in. */
const HOME_ISLAND_KEYS = ['home.continueWith', 'home.dayOf', 'fl.share', 'fl.copied', 'fl.copyFailed'] as const;

r.get('/', async (c) => {
  const t = tFor(c);
  const [verse, church] = await Promise.all([getDailyVerse(), nextChurchDay(t)]);
  const verseHref = verse && lhref(verseUrl(verse.shortName, verse.chapter, verse.verseStart, verse.verseEnd));

  return c.html(
    <Layout
      {...layoutProps(c)}
      title={`FLOGVIT.bible — ${t('home.metaTitle')}`}
      description={t('home.metaDesc')}
      styles={[FELLES_CSS, 'home.css']}
      scripts={['home.js']}
      wide
    >
      <div class="home-wrap" id="home" data-strings={islandStrings(t, HOME_ISLAND_KEYS)}>
        <div class="home-search">
          <SearchField />
        </div>
        <div class="home-top">
          <h1>{t('home.bible')}</h1>
          <p class="home-hint">
            {t('home.whereToBegin')} <a href={lhref('/joh/1')}>{verseRefName(43, 1)}</a>
          </p>
          {/* Filled by home.js: where the reader stopped, and their reading plan. */}
          <a class="home-continue" id="home-continue" hidden>
            <span></span>
            <Icon name="forward" />
          </a>
          <a class="home-plan" id="home-plan" href={lhref('/leseplan')} hidden></a>
          <div class="home-order" id="home-order" role="group" aria-label={t('home.order')} hidden>
            <button type="button" data-order="bible" aria-pressed="true">{t('home.bibleOrder')}</button>
            <button type="button" data-order="alphabetical" aria-pressed="false">{t('home.alphabetical')}</button>
          </div>
        </div>

        <Books />

        <div class="home-band">
          {verse && (
            <section data-setting-show="showDailyVerse" id="home-verse" data-ref={verseRefLabel(verse.bookId, verse.chapter, verse.verseStart, verse.verseEnd)}>
              <h2>{t('home.verseOfDay')}</h2>
              <p class="home-verse-text">{verse.text}</p>
              <a class="home-link" href={verseHref!}>
                {verseRefName(verse.bookId, verse.chapter, verse.verseStart, verse.verseEnd)}
              </a>
            </section>
          )}
          {church && (
            <section data-setting-show={church.setting}>
              {church.days.map((day, i) => (
                <>
                  <h2 class="home-church">
                    <a href={lhref(day.href)}>{day.name}</a>
                    {i === 0 && <time datetime={church.date}>{longDate(church.date)}</time>}
                  </h2>
                  <ul class="home-rows">
                    {day.rows.map((row) => (
                      <li>
                        <a href={lhref(row.href)}>
                          {row.title && <span class="home-row-title">{row.title}</span>}
                          <span class="home-row-ref">{row.ref}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </>
              ))}
              {church.setting === 'showReadingTexts' && (
                <a class="home-link" href={lhref('/lesetekster')}>
                  {t('home.allReadingTexts')} <Icon name="forward" size={16} />
                </a>
              )}
            </section>
          )}
          <section>
            <h2>{t('home.explore')}</h2>
            <ul class="home-explore">
              {EXPLORE.map(([path, key]) => (
                <li>
                  <a href={lhref(path)}>{t(key)}</a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
