// The front page (/). The search first, then all 66 books as covers with their
// chapters where the book stands, the sky with the verse of the day, what is read
// in church, four short books and the study pages (docs/claude/farge-og-omslag.md).
// Everything is server-rendered; home.js adds what is the reader's own (where
// they stopped, their reading plan), the A–Z order, and on wide screens the
// preview of the book pointed at.
import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Icon } from '../../views/icons.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { Cover, CoverArt } from '../../views/cover.tsx';
import { pictureFiles } from '../../views/chapter-picture.tsx';
import { Sky } from '../../views/sky.tsx';
import { TIMES } from '../../lib/time-to-read.ts';
import { minutesLabel } from '../../views/minutes.ts';
import { getDailyVerse } from '../../lib/bible.ts';
import { getBookStarts } from '../../lib/study-lists.ts';
import { bookMinutes, eveningBooks, PAGE_BOOK } from '../../lib/covers.ts';
import { skyOn } from '../../lib/sky.ts';
import { churchDayPath, comingChurchDays, type ChurchDay } from '../../lib/church-year.ts';
import { readingPlace, readingTypeKey } from '../../lib/reading-text-enrich.ts';
import { bookName, bookSpine, booksData, getBookInfoById, type BookInfo } from '../../lib/books-data.ts';
import { verseRefLabel, verseRefMarks, verseRefName } from '../../lib/verse-ref-label.ts';
import { CONFESSIONS_LOCALES, CONFESSIONS_PATH } from '../../lib/confessions-path.ts';
import { WORDS_LOCALES, WORDS_PATH } from '../../lib/words-path.ts';
import { INSIDE_PATH } from '../../lib/inside-path.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { howAreYouTexts } from '../../lib/how-are-you.ts';
import { AskRow, HOW_ARE_YOU_CSS } from '../../views/how-are-you.tsx';
import { currentIntlTag, currentLocale, islandStrings, layoutProps, lhref, tCtx, tFor, type MessageKey, type Translator, type Locale } from '../../lib/i18n.ts';
import { holyWeekDay } from '../../lib/church-wheel.ts';
import { WeekLink } from '../../views/walk.tsx';

const r = new Hono<AppEnv>();

const EXPLORE: [path: string, key: MessageKey, book: number][] = [
  ['/personer', 'nav.persons', PAGE_BOOK.persons],
  ['/historier', 'nav.stories', PAGE_BOOK.stories],
  ['/tidslinje', 'nav.timeline', PAGE_BOOK.timeline],
  ['/kart', 'fig.map', PAGE_BOOK.map],
  [INSIDE_PATH, 'inside.title', PAGE_BOOK.inside],
  ['/temaer', 'nav.themes', PAGE_BOOK.themes],
  [WORDS_PATH, 'rd.keyWords', PAGE_BOOK.words],
  [CONFESSIONS_PATH, 'conf.name', PAGE_BOOK.confessions],
  ['/profetier', 'nav.prophecies', PAGE_BOOK.prophecies],
  ['/dager', 'nav.days', PAGE_BOOK.churchYear],
  ['/tall', 'nav.numbers', PAGE_BOOK.numbers],
  ['/leseplan', 'home.readingPlans', PAGE_BOOK.plans],
];

/** What is only in some languages. */
const ONLY_IN: Record<string, readonly Locale[]> = { [WORDS_PATH]: WORDS_LOCALES, [CONFESSIONS_PATH]: CONFESSIONS_LOCALES };

/** A book: a press opens its chapters. `name` keeps one open at a time. */
function Book({ book, start }: { book: BookInfo; start?: string }) {
  const slug = toUrlSlug(book.short_name);
  const name = bookName(book);
  return (
    <details class={`home-book book-${book.id}`} name="home-book" data-book-id={book.id} data-name={name}>
      <summary>
        <CoverArt book={book.id} slice />
        <span class="home-book-spine">{bookSpine(book)}</span>
        <span class="home-book-name">{name}</span>
      </summary>
      <div class="home-chapters">
        <div class="home-cover">
          <span class="home-cover-art"><CoverArt book={book.id} /></span>
          <p class="home-cover-name" aria-hidden="true">
            {name}
          </p>
        </div>
        {start && <p class="home-start">{start}</p>}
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

async function Books() {
  const t = tCtx();
  const starts = await getBookStarts();
  return (
    <div class="home-books" id="home-books" {...pictureFiles()}>
      {(['OT', 'NT'] as const).map((testament) => {
        const key = testament === 'OT' ? 'st.ot' : 'st.nt';
        return (
          <section class="home-testament" aria-labelledby={key}>
            <h2 id={key}>{t(key)}</h2>
            <div class="home-wall">
              {booksData
                .filter((b) => b.testament === testament)
                .map((b) => (
                  <Book book={b} start={starts.get(b.id)} />
                ))}
              {/* What is left of the last row: home.js says how wide it is, and where the reader stopped. */}
              {testament === 'NT' && (
                <div class="home-free" id="home-free" hidden>
                  <button type="button" data-random>
                    <Icon name="book" size={20} />
                    {t('home.random')}
                  </button>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}

interface DayTexts {
  href: string;
  name: string;
  rows: { href: string; title: string; ref: string; book: number }[];
}

/** The next church day: with the lectionary where the language has it, else with the main texts of the day. */
function nextChurchDay(coming: ChurchDay[], t: Translator): { date: string; days: DayTexts[] } | null {
  const [next] = coming;
  if (!next) return null;
  const days = coming
    .filter((entry) => entry.date === next.date)
    .map((entry) => {
      const href = churchDayPath(entry);
      const read = entry.readings.flatMap((text) => text.slots.flatMap((slot) => slot.options[0]?.parts ?? [])).filter((p) => p.ranges.length > 0);
      return {
        href,
        name: entry.name,
        rows: read.length
          ? read.map(({ title, ranges }) => {
              const bookId = ranges[0]!.book_id;
              const { label, span } = readingPlace(ranges);
              return {
                // A reading in several places is only whole on the page of the day.
                href: span ? verseUrl(getBookInfoById(bookId)?.short_name ?? '', span.chapter, span.from, span.to) : href,
                title: title || t(readingTypeKey(bookId)),
                ref: label,
                book: bookId,
              };
            })
          : (entry.day?.references ?? [])
              .filter((ref) => ref.relevance === 'primary')
              .map((ref) => ({
                href: verseUrl(getBookInfoById(ref.bookId)?.short_name ?? '', ref.chapterId, ref.fromVerseId, ref.toVerseId),
                title: '',
                ref: verseRefName(ref.bookId, ref.chapterId, ref.fromVerseId, ref.toVerseId),
                book: ref.bookId,
              })),
      };
    });
  return { date: next.date, days };
}

const longDate = (date: string, weekday = true) =>
  new Intl.DateTimeFormat(currentIntlTag(), { weekday: weekday ? 'long' : undefined, day: 'numeric', month: 'long', timeZone: 'UTC' }).format(new Date(`${date}T00:00:00Z`));

/** The strings home.js builds DOM with. The server translates, the island fills in. */
const HOME_ISLAND_KEYS = ['home.continue', 'home.continueWith', 'home.dayOf', 'map.chapterRead', 'fl.share', 'fl.copied', 'fl.copyFailed', 'rd.isFavorite', 'nav.favorites',
  'cover.minutes', 'cover.oneMinute', 'time.plan', 'time.on', 'time.whole', 'time.other', 'time.psalm', 'is.untitled',
  'back.title', 'back.last', 'back.on', 'back.plan', 'back.short', 'common.close'] as const;

r.get('/', async (c) => {
  const t = tFor(c);
  const today = new Date().toISOString().slice(0, 10);
  const [verse, coming] = await Promise.all([getDailyVerse(), comingChurchDays(today)]);
  const church = nextChurchDay(coming, t);
  const inChurch = church?.date === today;
  const inHolyWeek = holyWeekDay(today);
  const day = longDate(today, !inChurch);
  const howAreYou = await howAreYouTexts(currentLocale());
  const verseHref = verse && lhref(verseUrl(verse.shortName, verse.chapter, verse.verseStart, verse.verseEnd));

  return c.html(
    <Layout
      {...layoutProps(c)}
      title={`FLOGVIT.bible — ${t('home.metaTitle')}`}
      description={t('home.metaDesc')}
      styles={[FELLES_CSS, 'home.css', 'read-chapters.css', 'sky.css', ...(howAreYou ? [HOW_ARE_YOU_CSS] : [])]}
      scripts={['home.js', ...(howAreYou ? ['how-are-you-row.js'] : [])]}
      wide
    >
      <div class="home-wrap" id="home" data-marks={JSON.stringify(verseRefMarks())} data-strings={islandStrings(t, HOME_ISLAND_KEYS)}>
        <div class="home-search">
          <SearchField />
        </div>
        {/* Filled by home.js for one who has been away for weeks (#572). */}
        <section class="home-back" id="home-back" aria-labelledby="home-back-title" hidden></section>
        <div class="home-main">
          <div class="home-top">
            <h1>{t('home.bible')}</h1>
            {/* Filled by home.js: where the reader stopped, and their reading plan. */}
            <a class="home-continue" id="home-continue" hidden></a>
            <a class="home-plan" id="home-plan" href={lhref('/leseplan')} hidden></a>
            <p class="home-hint" id="home-hint">
              {t('home.whereToBegin')} <a href={lhref('/joh/1')}>{verseRefName(43, 1)}</a>
            </p>
            <div class="home-order" id="home-order" role="group" aria-label={t('home.order')} hidden>
              <button type="button" data-order="bible" aria-pressed="true">{t('home.bibleOrder')}</button>
              <button type="button" data-order="alphabetical" aria-pressed="false">{t('home.alphabetical')}</button>
            </div>
          </div>

          <Books />

          <div class="home-today">
            {verse && (
              <Sky sky={skyOn(today, coming)}>
                <h2>
                  <span class="sr-only">{t('home.verseOfDay')}: </span>
                  {inChurch ? `${church.days[0]!.name} · ${day}` : day}
                </h2>
                <p class="home-verse-text" data-len={verse.text.length <= 85 ? 1 : verse.text.length <= 170 ? 2 : 3}>
                  {verse.text}
                </p>
                <p class="home-verse-ref" id="home-verse" data-verses={[verse.bookId, verse.chapter, verse.verseStart, verse.verseEnd ?? verse.verseStart].join('-')} data-ref={verseRefLabel(verse.bookId, verse.chapter, verse.verseStart, verse.verseEnd)}>
                  <a href={verseHref!}>{verseRefName(verse.bookId, verse.chapter, verse.verseStart, verse.verseEnd)}</a>
                </p>
              </Sky>
            )}
            {inHolyWeek && <WeekLink day={inHolyWeek} now />}
            {howAreYou && <AskRow texts={howAreYou} />}
            {/* What fits in the time the reader has (#573): home.js asks /api/time-to-read. */}
            <section class="home-time" id="home-time" hidden>
              <h2>{t('time.title')}</h2>
              <div class="home-times">
                {TIMES.map((n) => <button type="button" class="fl-chip" data-minutes={n} aria-pressed="false">{minutesLabel(n, t)}</button>)}
              </div>
              <div data-time-answer aria-live="polite"></div>
            </section>
            {church && (
              <section data-setting-show="showChurchYear">
                {church.days.map((d, i) => (
                  <>
                    <h2 class="home-church">
                      <a href={lhref(d.href)}>{inChurch && i === 0 ? t('home.churchToday') : d.name}</a>
                      {!inChurch && i === 0 && <time datetime={church.date}>{longDate(church.date)}</time>}
                    </h2>
                    <ul class="home-rows">
                      {d.rows.map((row) => (
                        <li>
                          <a href={lhref(row.href)}>
                            <Cover book={row.book} />
                            {row.title && <span class="home-row-title">{row.title}</span>}
                            <span class="home-row-ref">{row.ref}</span>
                          </a>
                        </li>
                      ))}
                    </ul>
                  </>
                ))}
              </section>
            )}
          </div>
        </div>

        <div class="home-below">
          <section>
            <h2>{t('home.evening')}</h2>
            <ul class="home-evening">
              {eveningBooks(today).map((id) => {
                const book = getBookInfoById(id)!;
                return (
                  <li>
                    <a href={lhref(`/${toUrlSlug(book.short_name)}/1`)}>
                      <span class={`cover book-${id}`}>
                        <CoverArt book={id} />
                        <span class="home-evening-name">{bookName(book)}</span>
                      </span>
                      <span class="home-minutes">{minutesLabel(bookMinutes(id), t)}</span>
                    </a>
                  </li>
                );
              })}
            </ul>
            <button type="button" class="home-random" id="home-random" data-random hidden>
              {t('home.random')}
            </button>
          </section>
          <section>
            <h2>{t('home.explore')}</h2>
            <ul class="home-explore">
              {EXPLORE.filter(([path]) => (ONLY_IN[path] ?? [currentLocale()]).includes(currentLocale())).map(([path, key, book]) => (
                <li>
                  <a href={lhref(path)} class={`book-${book}`}>
                    <CoverArt book={book} />
                    <span>{t(key)}</span>
                  </a>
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
