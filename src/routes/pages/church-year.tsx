// The church year (#346): `/dager` is the one list of coming church days, and a
// day shows its texts first and what the day is about below them. A day of the
// year is `/dager/<id>`, in every language; any date of the lectionary is
// `/lesetekster/<date>` (#40), where the language has it.

import { Hono } from 'hono';
import type { Child } from 'hono/jsx';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { ChurchWheel } from '../../views/church-wheel.tsx';
import { banded, Cover } from '../../views/cover.tsx';
import { Icon } from '../../views/icons.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { Footnotes } from '../../views/footnotes.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, TopicRow } from '../../views/detail.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { ChipRow, ExpandRow, FELLES_CSS, FELLES_JS, RunningVerses, Section, VerseText } from '../../views/felles.tsx';
import dayCasts from '../../lib/day-casts.json' with { type: 'json' };
import { PEOPLE_CSS } from '../../views/person.tsx';
import { sceneBand, ScenePicture, SCENES_CSS } from '../../views/story.tsx';
import { holyWeekDay } from '../../lib/church-wheel.ts';
import { WeekLink } from '../../views/walk.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { metaText } from '../../lib/meta-text.ts';
import { churchDayById, churchDayOn, churchDayPath, colourOf, comingChurchDays, dayBook, mainReading, pictureOf, readingDayNames, todayIso, type ChurchDay, type DayChoice } from '../../lib/church-year.ts';
import { verseRefLabel } from '../../lib/verse-ref-label.ts';
import { getBookInfoById } from '../../lib/books-data.ts';
import {
  defaultBibleForLanguage,
  getDayById,
  getReadingTextById,
  getReadingTextLanguages,
  getReadingTextsByDate,
  normalizeBibleId,
  type DayData,
  type DayReference,
  type ReadingPart,
} from '../../lib/bible.ts';
import { enrichWithVerseText, formatVerseRefLabel, readingPlace, readingTypeKey, refTextWithoutSystem, type EnrichedVerse } from '../../lib/reading-text-enrich.ts';
import { fmtDate, href, layoutProps, lhref, tCtx, tEnum, tFor, type Translator } from '../../lib/i18n.ts';
import { localesWithContent } from '../../lib/lang.ts';

const r = new Hono<AppEnv>();
const CSS = 'church-year.css';

const capital = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);
const fullDate = (date: string) => capital(fmtDate(date, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }));

const refPath = (ref: DayReference) => verseUrl(getBookInfoById(ref.bookId)?.short_name ?? '', ref.chapterId, ref.fromVerseId, ref.toVerseId);
const refLabel = (ref: DayReference) => verseRefLabel(ref.bookId, ref.chapterId, ref.fromVerseId, ref.toVerseId);
const primary = (refs: DayReference[] = []) => refs.filter((ref) => ref.relevance === 'primary');

// ---------- the list ----------

/** What the list says a day is about: the gospel that is read, or the main texts of the day. */
function dayLine(t: Translator, { day, readings }: ChurchDay): string {
  if (day?.category === 'jewish') return t('day.cat.jewish');
  const gospel = mainReading(readings);
  if (gospel) return readingPlace(gospel.ranges).label;
  return primary(day?.references).map(refLabel).join(' · ') || day?.description || '';
}

const DAY_CASTS: Record<string, string[]> = dayCasts;

function DayRow({ entry }: { entry: ChurchDay }) {
  const line = dayLine(tCtx(), entry);
  return (
    <a class="fl-row fl-link-row cy-row" href={lhref(churchDayPath(entry))}>
      <span class={`cy-dot cy-${colourOf(entry) ?? 'none'}`} aria-hidden="true" />
      <time class="cy-day" datetime={entry.date}>{fmtDate(entry.date, { weekday: 'short', day: 'numeric' })}</time>
      <span class="fl-link-text">
        <span class={entry.day ? 'fl-row-name' : 'fl-row-name is-plain'}>{entry.name}</span>
        {line && <span class="fl-row-line fl-clamp">{line}</span>}
      </span>
      <ScenePicture {...pictureOf(entry)} ids={DAY_CASTS[entry.day?.id ?? '']} book={dayBook(entry)} cls="person-day" />
    </a>
  );
}

function Months({ months }: { months: [month: string, days: ChurchDay[]][] }) {
  return (
    <>
      {months.map(([month, days]) => (
        <Section title={capital(fmtDate(`${month}-01`, { month: 'long', year: 'numeric' }))}>
          <div class="fl-list">
            {days.map((entry) => (
              <DayRow entry={entry} />
            ))}
          </div>
        </Section>
      ))}
    </>
  );
}

/** The next church day, with its texts: a press on one opens it on the page of the day. */
function NextDay({ entry, days }: { entry: ChurchDay; days: ChurchDay[] }) {
  const t = tCtx();
  const path = churchDayPath(entry);
  const texts = entry.readings.length
    ? entry.readings.flatMap((reading, i) =>
        reading.slots.flatMap((slot, j) =>
          (slot.options[0]?.parts ?? [])
            .filter((p) => p.ranges.length > 0)
            .map((p, k) => ({ id: textId(i, j, 0, k), book: p.ranges[0]!.book_id, ref: readingPlace(p.ranges).label, title: p.title || t(readingTypeKey(p.ranges[0]!.book_id)) })),
        ),
      )
    : primary(entry.day?.references).map((ref, i) => ({ id: mainTextId(i), book: ref.bookId, ref: refLabel(ref), title: ref.reason ?? '' }));
  return (
    <section class="cy-next" aria-label={t('days.next')}>
      <a class="cy-wheel-link" href={lhref(path)}>
        <ChurchWheel
          today={todayIso()}
          days={days.flatMap((d) => { const colour = colourOf(d); return colour ? [{ date: d.date, colour }] : []; })}
          when={capital(fmtDate(entry.date, { weekday: 'long', day: 'numeric', month: 'long' }))}
          name={entry.name}
        />
      </a>
      {texts.map((text) => (
        <a class="cy-text" href={lhref(`${path}#${text.id}`)}>
          <Cover book={text.book} />
          <span class="fl-link-text">
            <span class="fl-row-name">{text.title || text.ref}</span>
            {text.title && <span class="fl-row-line">{text.ref}</span>}
          </span>
          <Icon name="forward" size={16} />
        </a>
      ))}
    </section>
  );
}

const CHOICES: Record<string, DayChoice> = { hoytid: 'feast', jodisk: 'jewish' };
/** How many days stand open before «Show more», counted in whole months. */
const OPEN_DAYS = 20;

r.get('/dager', async (c) => {
  const t = tFor(c);
  const all = await comingChurchDays();
  const choice = CHOICES[c.req.query('utvalg') ?? ''];
  const isJewish = (d: ChurchDay) => d.day?.category === 'jewish';
  const by = { feast: all.filter((d) => d.day && !isJewish(d)), jewish: all.filter(isJewish) };
  const shown = choice ? by[choice] : all;
  const next = choice ? undefined : shown[0];

  const months = [...Map.groupBy(next ? shown.slice(1) : shown, (d) => d.date.slice(0, 7))];
  let open = 0;
  let cut = 0;
  while (cut < months.length && open < OPEN_DAYS) open += months[cut++]![1].length;

  return c.html(
    <Layout
      {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.churchYear, title: t('nav.days') })}
      wide
      title={`${t('nav.days')} — FLOGVIT.bible`}
      description={t('days.meta')}
      styles={[FELLES_CSS, CSS, PEOPLE_CSS, SCENES_CSS]}
    >
      <div class="fl-page cy-list" data-live-list>
        {next && <NextDay entry={next} days={all} />}
        <ChipRow
          label={t('fl.show')}
          chips={[
            { name: t('common.all'), count: all.length, path: '/dager', on: !choice },
            { name: t('days.feasts'), count: by.feast.length, path: '/dager?utvalg=hoytid', on: choice === 'feast' },
            { name: t('day.cat.jewish'), count: by.jewish.length, path: '/dager?utvalg=jodisk', on: choice === 'jewish' },
          ]}
        />
        <Months months={months.slice(0, cut)} />
        {cut < months.length && (
          <details class="fl-rest">
            <summary class="fl-action fl-wide">{t('fl.showMore')}</summary>
            <Months months={months.slice(cut)} />
          </details>
        )}
      </div>
    </Layout>,
  );
});

// The readings had a list of their own (#76); the church year has both.
r.get('/lesetekster', (c) => c.redirect(lhref('/dager'), 301));

// ---------- one day ----------

/** The address of one text on the page of its day. */
const textId = (reading: number, slot: number, option: number, part: number) => `tekst-${[reading, slot, option, part].map((n) => n + 1).join('-')}`;
const mainTextId = (i: number) => `tekst-${i + 1}`;

type Enriched = Awaited<ReturnType<typeof enrichWithVerseText>>;

/** The readings with the text of their verses, in the edition the address asks for. */
async function withVerses(texts: ChurchDay['readings'], query: (name: string) => string | undefined): Promise<Enriched[]> {
  const bible = normalizeBibleId(query('bible')) || (await defaultBibleForLanguage());
  const mapping = normalizeBibleId(query('mapping')) || 'osnb';
  // One at a time: each is many small queries, and the pool is small (#19).
  const out: Enriched[] = [];
  for (const text of texts) out.push(await enrichWithVerseText(text, bible, mapping));
  return out;
}

function ReadingRow({ id, part, verses }: { id: string; part: ReadingPart; verses: EnrichedVerse[] }) {
  const t = tCtx();
  const bookId = part.ranges[0]?.book_id;
  // The label is made of the verses that are shown, so it can neither show the
  // id of a numbering (`@dnb2024`) nor promise another place than the text (#92).
  const oneBook = part.ranges.every((range) => range.book_id === bookId);
  const label = (oneBook && bookId && formatVerseRefLabel(bookId, verses)) || part.refs.map(refTextWithoutSystem).join('; ');
  const book = bookId ? (getBookInfoById(bookId)?.short_name ?? '') : '';
  const [first] = verses;
  return (
    <ExpandRow open id={id} cover={bookId && <Cover book={bookId} />} name={label} line={part.title || (bookId ? t(readingTypeKey(bookId)) : '')}>
      {first ? (
        <>
          <VerseText bookId={bookId!} verses={verses} />
          <a class="fl-link" href={lhref(verseUrl(book, first.chapter, first.verse))}>{t('fl.readInChapter')}</a>
        </>
      ) : (
        <p class="fl-note">{t('rt.verseUnavailable')}</p>
      )}
    </ExpandRow>
  );
}

function Readings({ readings }: { readings: Enriched[] }) {
  const t = tCtx();
  return (
    <>
      {readings.map((reading, i) => (
        <section class="cy-readings">
          {readings.length > 1 && <h2>{readingDayNames([reading])}</h2>}
          {reading.slots.map((slot, j) =>
            slot.options.map((option, k) => (
              <>
                {k > 0 && <p class="cy-or">{t('rt.or')}</p>}
                {option.parts.map((part, l) => (
                  <ReadingRow id={textId(i, j, k, l)} part={part} verses={reading.verses[part.display_ref] ?? []} />
                ))}
              </>
            )),
          )}
        </section>
      ))}
    </>
  );
}

/** The texts of the day, then what it is about; what else there is stands beside them on a wide screen. */
function DayPage({ following, aside, foot, children }: { following?: ChurchDay; aside?: Child; foot?: Child; children: Child }) {
  return (
    <div class="dt-page cy-page">
      <div class="dt-main">{children}</div>
      {aside && <div class="dt-aside">{aside}</div>}
      <div class="dt-foot">
        {foot}
        {following && (
          <Section title={tCtx()('days.following')}>
            <DayRow entry={following} />
          </Section>
        )}
      </div>
    </div>
  );
}

/** The band over a day: its picture, its name, its date and what kind of day it is. */
const dayBand = (t: Translator, date: string, name: string, note: string[], { kind, id }: ReturnType<typeof pictureOf>) =>
  banded({
    title: name,
    sub: [date && fullDate(date), ...note].filter(Boolean).join(' · '),
    open: true,
    back: { href: '/dager', label: t('nav.days') },
    ...sceneBand(kind, id, PAGE_BOOK.churchYear),
  });

/** The first church day after a date. */
const dayAfter = async (date: string) => (await comingChurchDays()).find((d) => d.date > date && d.day?.category !== 'jewish');

const seriesNote = (t: Translator, readings: { series: string | null }[]) =>
  [...new Set(readings.map((x) => x.series).filter((s) => s !== null))].map((series) => t('home.lectionarySeries', { series }));

r.get('/dager/:dayId', async (c) => {
  const t = tFor(c);
  const id = c.req.param('dayId');
  const [row, entry] = await Promise.all([getDayById(id), churchDayById(id)]);
  if (!row || !entry) return c.notFound();
  let data: DayData;
  try {
    data = JSON.parse(row.content) as DayData;
  } catch {
    return c.notFound();
  }

  const readings = await withVerses(entry.readings, (name) => c.req.query(name));
  const main = primary(data.references);
  const rest = (data.references ?? []).filter((ref) => ref.relevance === 'secondary');
  // The church's own texts are the texts of the day where we have them; ours are
  // then among the others.
  const others = readings.length ? [...main, ...rest] : rest;
  const about = [
    ['days.basis', data.biblicalBasis],
    ['days.significance', data.significance],
    ['days.otConnections', data.otConnections],
    ['days.liturgical', data.liturgicalContext],
    ['days.history', data.history],
  ] as const;
  const later = entry.day!.dates.filter((date) => date > entry.date);
  const inHolyWeek = entry.date && entry.day!.category !== 'jewish' ? holyWeekDay(entry.date) : undefined;

  return c.html(
    <Layout
      {...layoutProps(c)}
      {...dayBand(t, entry.date, data.name, [tEnum(t, 'day.cat.', data.category), ...seriesNote(t, readings)], pictureOf(entry))}
      wide
      title={`${data.name} — FLOGVIT.bible`}
      description={metaText(data.description)}
      styles={[...DETAIL_STYLES, CSS, PEOPLE_CSS, SCENES_CSS]}
      scripts={DETAIL_SCRIPTS}
    >
      <DayPage
        following={await dayAfter(entry.date)}
        aside={
          <>
            {others.length > 0 && (
              <Section title={t('days.otherTexts')}>
                <div class="fl-list">
                  {others.map((ref) => (
                    <a class="fl-row fl-link-row" href={lhref(refPath(ref))}>
                      <span class="fl-link-text">
                        <span class="fl-row-name">{refLabel(ref)}</span>
                        {ref.reason && <span class="fl-row-line">{ref.reason}</span>}
                      </span>
                    </a>
                  ))}
                </div>
              </Section>
            )}

            {later.length > 0 && (
              <section class="cy-about">
                <h2>{t('days.dates')}</h2>
                <ul class="cy-dates">
                  {later.map((date) => (
                    <li>
                      <time datetime={date}>{fullDate(date)}</time>
                    </li>
                  ))}
                </ul>
              </section>
            )}
          </>
        }
        foot={<TopicRow itemType="day" itemId={data.id} />}
      >
        {inHolyWeek && <WeekLink day={inHolyWeek} />}
        {readings.length > 0 ? (
          <Readings readings={readings} />
        ) : (
          main.length > 0 && (
            <section class="cy-readings">
              {main.map((ref, i) => (
                <ExpandRow open id={mainTextId(i)} cover={<Cover book={ref.bookId} />} name={refLabel(ref)}>
                  <RunningVerses
                    bookId={ref.bookId}
                    chapter={ref.chapterId}
                    start={ref.fromVerseId}
                    end={ref.toVerseId}
                    max={60}
                  />
                  {ref.reason && <p class="fl-note">{ref.reason}</p>}
                </ExpandRow>
              ))}
            </section>
          )
        )}
        <section class="cy-about">
          <h2>{t('days.about')}</h2>
          <p>
            {data.description}
            {data.footnotes && data.footnotes.length > 0 && <Footnotes footnotes={data.footnotes} defaultOpen />}
          </p>
          {about.map(
            ([key, text]) =>
              text && (
                <>
                  <h3>{t(key)}</h3>
                  <p>
                    <InlineRefs text={text} />
                  </p>
                </>
              ),
          )}
        </section>
      </DayPage>
    </Layout>,
  );
});

r.get('/lesetekster/:date{[0-9]{4}-[0-9]{2}-[0-9]{2}}', async (c) => {
  const t = tFor(c);
  const date = c.req.param('date');
  const texts = await getReadingTextsByDate(date);
  const locales = localesWithContent(await getReadingTextLanguages(date));

  // A day that exists, but not in this language, is read where it is (#76): a
  // link is shared with someone who reads another language. 302, because which
  // languages have the readings is a property of the data. A date without a
  // reading anywhere is a 404.
  if (texts.length === 0) {
    const target = locales.find((l) => l !== layoutProps(c).locale);
    if (!target) return c.notFound();
    return c.redirect(href(target, `/lesetekster/${date}`) + new URL(c.req.url).search, 302);
  }

  const readings = await withVerses(texts, (name) => c.req.query(name));
  const day = await churchDayOn(date);
  const names = readingDayNames(texts);

  return c.html(
    <Layout
      {...layoutProps(c)}
      {...dayBand(t, date, names, seriesNote(t, texts), pictureOf({ day, readings }))}
      wide
      locales={locales}
      title={`${names}, ${fmtDate(date, { day: 'numeric', month: 'long', year: 'numeric' })} — FLOGVIT.bible`}
      description={t('rt.detailMeta', { name: names })}
      styles={[...DETAIL_STYLES, CSS, PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS]}
    >
      <DayPage following={await dayAfter(date)}>
        <Readings readings={readings} />
        {day && (
          <section class="cy-about">
            <h2>{t('days.about')}</h2>
            <p>{day.description}</p>
            <a class="fl-link" href={lhref(`/dager/${day.id}`)}>{t('days.moreAbout', { name: day.name })}</a>
          </section>
        )}
      </DayPage>
    </Layout>,
  );
});

/**
 * The old addresses by row id: 301 to the date while the row is there. An id
 * from an earlier import is gone; a guess would be some other day.
 */
r.get('/lesetekster/:id{[0-9]+}', async (c) => {
  const text = await getReadingTextById(parseInt(c.req.param('id'), 10));
  if (!text) return c.notFound();
  return c.redirect(lhref(`/lesetekster/${text.date}`), 301);
});

export default r;
