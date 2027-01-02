// Overview pages: editions, prophecies, parallels, the timeline and statistics.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { Band, banded, Cover, CoverArt } from '../../views/cover.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { EditionCredit } from '../../views/edition-credit.tsx';
import { DETAIL_STYLES, TopicRow } from '../../views/detail.tsx';
import { verseUrl } from '../../views/verse-display.tsx';
import { ExpandRow, FELLES_CSS, FELLES_JS, GroupChips, Hits, LinkRow, ListResult, RunningVerses, Section } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { Icon } from '../../views/icons.tsx';
import { HOLY_WEEK_PATH, Walk, WalkEnd } from '../../views/walk.tsx';
import { BOOK_ROAD_PATH } from '../../lib/book-road-path.ts';
import { JERUSALEM_PATH } from '../../lib/jerusalem-path.ts';
import { find } from '../../lib/study-lists.ts';
import { periodYears } from '../../lib/timeline.ts';
import { ERAS } from '../../lib/lifetimes.ts';
import { Lifetimes } from '../../views/lifetimes.tsx';
import { PEOPLE_CSS } from '../../views/person.tsx';
import { sceneBand, ScenePicture, SCENES_CSS } from '../../views/story.tsx';
import { walkWords } from '../../lib/walk-words.ts';
import { metaText } from '../../lib/meta-text.ts';
import { roadShareCard } from '../../lib/share-card.ts';
import { clothClass, PAGE_BOOK, periodCover } from '../../lib/covers.ts';
import { arcPath, BASE, bookLine } from '../../lib/prophecy-arcs.ts';
import { verseRefBook, verseRefLabel, verseRefName, verseSpan } from '../../lib/verse-ref-label.ts';
import { bookAbbrByShort, gospelName, GOSPELS } from '../../lib/books-data.ts';
import {
  getProphecies,
  getProphecyCategories,
  getGospelParallelById,
  getGospelParallels,
  getGospelParallelSections,
  getVerses,
  getBibleTimeline,
  getBibleStatistics,
  getBibleEditions,
  getBibleEditionById,
  getTopWords,
  type GospelParallel,
  type GospelParallelPassage,
  type ProphecyReference,
  type TimelineEvent,
  normalizeBibleId,
  defaultBibleForLanguage,
} from '../../lib/bible.ts';
import { GonePage } from './misc.tsx';
import { OWN_EDITIONS } from '../../lib/editions.ts';
import { OwnEdition } from '../../views/own-work.tsx';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { absoluteUrl } from '../../lib/site-url.ts';
import { layoutProps, tFor, lhref, href, currentIntlTag, langName, scriptName } from '../../lib/i18n.ts';
import { tCtx, tEnum } from '../../lib/i18n.ts';
import { pickLocalisedText, localesWithContent, localeToContentLanguage } from '../../lib/lang.ts';

const r = new Hono<AppEnv>();

function prophecyRefLabel(ref: ProphecyReference): string {
  return verseRefLabel(ref.book_id, ref.chapter, ref.verse_start, ref.verse_end);
}

/** One side of a prophecy: what it is, where it stands, and the text. */
function ProphecyPassage({ what, passage }: { what: string; passage: ProphecyReference }) {
  const shortName = passage.book_short_name || '';
  return (
    <div class="fl-passage">
      <div class="fl-passage-head">
        <h3 class="fl-passage-what">{what}</h3>
        <a class="fl-passage-ref" href={lhref(verseUrl(shortName, passage.chapter, passage.verse_start, passage.verse_end))}>
          {prophecyRefLabel(passage)}
        </a>
      </div>
      <RunningVerses
        bookId={passage.book_id}
        chapter={passage.chapter}
        start={passage.verse_start}
        end={passage.verse_end}
      />
    </div>
  );
}

/** Where something stands, on the colour of its book. */
const RefTile = ({ passage }: { passage: ProphecyReference }) => (
  <span class={`ref-tile book-${passage.book_id}`}>{prophecyRefLabel(passage)}</span>
);

// ---------- /oversettelser/:id (info per oversettelse) ----------
//
// Listen over oversettelser bor på brukersiden /oversettelser (der egne bibler
// lastes opp); dette er den offentlige INFO-siden per utgave. Radene kommer fra
// bible_editions, som importøren fyller for hver oversettelse vi henter tekst
// for — en ny oversettelse gir altså info-side automatisk.

// Enum-verdier fra meta.json → etikett i ordboka (#22). Nøklene er data og
// like på alle språk; bare visningen oversettes. `label()` faller tilbake til
// selve verdien for ukjente nøkler, som før.
const label = (prefix: string, key: string | null | undefined) =>
  key ? tEnum(tCtx(), prefix, key) : null;

function EditionRow({ term, children }: { term: string; children?: unknown }) {
  return (
    <div class="edition-row">
      <dt>{term}</dt>
      <dd>{children as never}</dd>
    </div>
  );
}

r.get('/oversettelser/:id', async (c) => {
  const t = tFor(c);
  const edition = await getBibleEditionById(c.req.param('id'));
  if (!edition) return c.notFound();

  const { meta, license } = edition;
  const name = edition.name_native;
  const basis = [
    ...(meta.textual_basis?.ot ?? []).map((b) => ({ testament: 'ed.otShort' as const, translation: b })),
    ...(meta.textual_basis?.nt ?? []).map((b) => ({ testament: 'ed.ntShort' as const, translation: b })),
  ];

  // Krediteringskravet forplanter seg til oversettelser som bygger på kilden, så
  // vi lenker til kildeutgavene som HAR info-side hos oss.
  // Navn per id, ikke bare id-ene: lenketeksten var oversettelses-id-en
  // («sblgnt») framfor utgavens navn (#38).
  const knownNames = new Map((await getBibleEditions()).map((e) => [e.id, e.name_native] as const));
  const known = new Set(knownNames.keys());
  const editionLabel = (id: string) => knownNames.get(id) ?? id;
  const sourceTranslations = [
    ...basis.map((b) => b.translation),
    ...(meta.derived_from?.translation ? [meta.derived_from.translation] : []),
  ].filter((m, i, arr) => arr.indexOf(m) === i);
  const attributionSources = sourceTranslations.filter((m) => known.has(m) && m !== edition.id);

  // «Karakter»-punktene er utsagn om utgaven, men de leses av den som er på
  // siden — de hører til leserens språk, ikke utgavens (free-bible#23).
  // Punkter uten tekst i noe språk i kjeden faller bort framfor å bli tomme <li>.
  const legacyNotes = (meta.legacy ?? [])
    .map((l) => pickLocalisedText(l.text))
    .filter((n): n is { text: string; lang: string | null } => n !== null);

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({
        book: PAGE_BOOK.translations,
        title: name,
        sub: meta.name?.en && meta.name.en !== name ? <span lang="en">{meta.name.en}</span> : undefined,
        back: { href: '/oversettelser', label: t('nav.translations') },
      })}
      title={`${name} — ${t('nav.translations')} — FLOGVIT.bible`}
      description={t('ed.metaDesc', { name: edition.abbreviation ? `${name} (${edition.abbreviation})` : name })}
      styles={['overview.css']}
      canonical={absoluteUrl(lhref(`/oversettelser/${edition.id}`))}
    >
      <div class="overview-main">
        <div class="container">
          <section class="overview-section">
            <h2>{t('ed.about')}</h2>
            <dl class="edition-facts">
              {edition.abbreviation ? <EditionRow term={t('ed.abbreviation')}>{edition.abbreviation}</EditionRow> : null}
              {/* ISO-kodene sto rått («en / eng — skrift Latn»); dataene har
                  70+ språkkoder og 17 skriftkoder, så navnene kommer fra Intl
                  med ordboka som overstyring der ICU mangler noe (#38). */}
              <EditionRow term={t('ed.language')}>
                {langName(t, edition.lang_iso639_1 || edition.lang_iso639_3 || '')}
                {edition.script ? ` — ${t('ed.script', { script: scriptName(edition.script) })}` : ''}
                {edition.direction === 'rtl' ? ` (${t('ed.rtl')})` : ''}
              </EditionRow>
              {label('ed.philosophy.', edition.philosophy)
                ? <EditionRow term={t('ed.philosophy')}>{label('ed.philosophy.', edition.philosophy)}</EditionRow> : null}
              {label('ed.tradition.', edition.tradition)
                ? <EditionRow term={t('ed.tradition')}>{label('ed.tradition.', edition.tradition)}</EditionRow> : null}
              {edition.body ? <EditionRow term={t('ed.body')}>{edition.body}</EditionRow> : null}
              {meta.publisher ? <EditionRow term={t('ed.imprint')}>{meta.publisher}</EditionRow> : null}
              {meta.translators?.length
                ? <EditionRow term={meta.translators.length > 1 ? t('ed.translators') : t('ed.translator')}>{meta.translators.join(', ')}</EditionRow> : null}
              {edition.year_published
                ? <EditionRow term={t('ed.published')}>{edition.year_published}{meta.year?.revised ? `, ${t('ed.revised', { year: meta.year.revised })}` : ''}</EditionRow> : null}
              {meta.work?.method?.length
                ? <EditionRow term={t('ed.method')}>{meta.work.method.map((m) => label('ed.method.', m)).join(', ')}</EditionRow> : null}
              {meta.work?.source_languages?.length
                ? <EditionRow term={t('ed.translatedFrom')}>
                    {meta.work.source_languages.map((l) => langName(t, l)).join(', ')}
                  </EditionRow> : null}
              {basis.length
                ? <EditionRow term={t('ed.textualBasis')}>
                    {basis.map((b) => `${t(b.testament)}: ${label('ed.basis.', b.translation)}`).join(' · ')}
                  </EditionRow> : null}
              {meta.derived_from?.translation
                ? <EditionRow term={t('ed.basedOn')}>
                    {known.has(meta.derived_from.translation)
                      ? <a href={lhref(`/oversettelser/${meta.derived_from.translation}`)}>
                          {editionLabel(meta.derived_from.translation)}
                        </a>
                      : editionLabel(meta.derived_from.translation)}
                    {meta.derived_from.relation === 'revision_of' ? ` (${t('ed.revision')})` : ''}
                  </EditionRow> : null}
              {meta.links?.homepage
                ? <EditionRow term={t('ed.homepage')}>
                    <a href={meta.links.homepage} target="_blank" rel="noopener noreferrer">{meta.links.homepage}</a>
                  </EditionRow> : null}
            </dl>
          </section>

          {edition.books ? (
            <section class="overview-section">
              <h2>{t('ed.coverage')}</h2>
              <dl class="edition-facts">
                <EditionRow term={t('ed.scope')}>{label('ed.testament.', edition.testament)}</EditionRow>
                <EditionRow term={t('ed.books')}>{edition.books}</EditionRow>
                {edition.chapters ? <EditionRow term={t('ed.chapters')}>{edition.chapters}</EditionRow> : null}
                {edition.verses ? <EditionRow term={t('ed.verses')}>{edition.verses}</EditionRow> : null}
                <EditionRow term={t('ed.deutero')}>
                  {meta.coverage?.deuterocanonical ? t('common.yes') : t('common.no')}
                </EditionRow>
                {meta.features?.strongs ? <EditionRow term={t('ed.strongs')}>{t('common.yes')}</EditionRow> : null}
              </dl>
            </section>
          ) : null}

          {legacyNotes.length ? (
            <section class="overview-section">
              <h2>{t('ed.character')}</h2>
              <ul class="edition-notes">
                {legacyNotes.map((n) => <li lang={n.lang ?? undefined}>{n.text}</li>)}
              </ul>
            </section>
          ) : null}

          {/* Lisensseksjonen rendres ALLTID. En utelatt seksjon leses som «ingen
              begrensninger», og det er nettopp den feilen vi ikke skal gjøre. */}
          <section class="overview-section">
            <h2>{t('ed.license')}</h2>
            {(OWN_EDITIONS as readonly string[]).includes(edition.id) && <OwnEdition />}
            {license ? (
              <>
                <dl class="edition-facts">
                  <EditionRow term={t('ed.licenseRow')}>
                    {license.license}
                    {license.spdx ? <span class="edition-spdx"> {license.spdx}</span> : null}
                  </EditionRow>
                  <EditionRow term={t('ed.attribution')}>
                    {license.attribution_required ? t('ed.required') : t('ed.notRequired')}
                  </EditionRow>
                  <EditionRow term={t('ed.commercial')}>
                    {license.noncommercial ? t('ed.notAllowed') : t('ed.allowed')}
                  </EditionRow>
                </dl>
                {license.attribution_required ? (
                  <p class="edition-license-required" dangerouslySetInnerHTML={{ __html: t('ed.attributionRequired') }} />
                ) : null}
                {/* The credit a licence asks for stands HERE and nowhere else
                    (#206): the sources on the page's language, with links. Where
                    license.json has `credits`, its `statement` is our internal
                    note and is not shown; a harvested edition's statement is the
                    publisher's own licence notice, and stands. */}
                {license.credits?.length ? (
                  <EditionCredit licence={license} />
                ) : license.statement ? (
                  <blockquote class="edition-license-statement" lang="en">{license.statement}</blockquote>
                ) : null}
              </>
            ) : (
              <p class="edition-license-missing" dangerouslySetInnerHTML={{ __html: t('ed.licenseMissing') }} />
            )}

            {attributionSources.length ? (
              <p class="edition-license-inherited">
                {t('ed.buildsOn')}{' '}
                {attributionSources.map((m, i) => (
                  <>
                    {i > 0 ? ', ' : ''}
                    <a href={lhref(`/oversettelser/${m}`)}>{editionLabel(m)}</a>
                  </>
                ))}
                . {t('ed.inheritedTerms')}
              </p>
            ) : null}
          </section>

          {meta.provenance ? (
            <section class="overview-section">
              <h2>{t('ed.sources')}</h2>
              <p class="overview-intro">
                {meta.provenance.generated
                  ? t('ed.provenanceUpdated', {
                      method: tEnum(t, 'ed.provMethod.', meta.provenance.method ?? ''),
                      date: meta.provenance.generated,
                    })
                  : t('ed.provenance', {
                      method: tEnum(t, 'ed.provMethod.', meta.provenance.method ?? ''),
                    })}
              </p>
              {meta.provenance.sources?.length ? (
                <ul class="edition-notes">
                  {meta.provenance.sources.map((s) => (
                    <li>
                      {s.url ? (
                        <a href={s.url} target="_blank" rel="noopener noreferrer">{s.url}</a>
                      ) : t('ed.unknownSource')}
                      {s.fields?.length ? <span class="edition-spdx"> {s.fields.join(', ')}</span> : null}
                    </li>
                  ))}
                </ul>
              ) : null}
            </section>
          ) : null}
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /kjente-vers: FJERNET (#58) ----------
//
// Sida viste 62 kort fra `important_verses`, og KILDEN til den tabellen ble
// slettet i free-bible 2026-07-29 (`0afddcdb8`): sitatene var fra en
// oversettelse vi ikke eier, utvalget var avskrevet uten kilde, og tre av
// referansene pekte på feil vers fordi fila brukte europeisk versnummerering
// der osnb følger hebraisk. `Sal 46:1` ga overskriften «Til kordirigenten»
// framfor «Gud er vår tilflukt». Radene kunne ikke regenereres av noen, og
// siden serverte nøyaktig de feilene kilden ble slettet for.
//
// Utvalget ble ikke skrevet om her. «Kjent vers» er et KULTURFAKTUM, ikke en
// egenskap ved teksten, og free-bible#22 målte at referansegrafen ikke kan
// erstatte lista (null overlapp mellom topp-100 innkommende referanser og de
// 49). Å plukke 62 vers på nytt i dette repoet ville vært den samme kildeløse
// lista én gang til, bare med vår signatur på. Kravene til en gjeninnføring —
// egen tekst, hebraisk nummerering, per språk, kildeangivelse — står i
// free-bible#22, og sangkorpuset (free-bible#8) er kandidaten.
//
// 410, ikke 404: adressen sto i navigasjonen og i sitemapen, altså er den
// indeksert og bokmerket. 404 sier «ikke her nå» og blir prøvd igjen; 410 sier
// «fjernet med vilje».

r.get('/kjente-vers', (c) => c.html(GonePage(layoutProps(c)), 410));

// ---------- /profetier ----------

r.get('/profetier', async (c) => {
  const t = tFor(c);
  const categories = await getProphecyCategories();
  const prophecies = await getProphecies();
  const groups = categories
    .map((cat) => ({ id: cat.id, name: cat.name, rows: prophecies.filter((p) => p.category_id === cat.id) }))
    .filter((g) => g.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.prophecies, title: t('nav.prophecies'), sub: (
        <>
          <span class="only-narrow">{t('pr.count', { n: prophecies.length })}</span>
          <span class="only-wide">{t('pr.fromTo', { n: prophecies.length })}</span>
        </>
      ) })}
      wide
      title={`${t('pr.title')} — FLOGVIT.bible`}
      description={t('pr.meta')}
      styles={[...DETAIL_STYLES, 'prophecies.css', PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS, 'tagging.js', 'prophecies.js']}
    >
      <div class="fl-page" data-live-list>
        <figure class="pr-arcs">
          <svg viewBox="0 0 1000 152" preserveAspectRatio="none" role="img" aria-label={t('pr.arcs')}>
            {bookLine.map((b) => (
              <rect class={`book-mark book-${b.id}`} x={b.x.toFixed(1)} y={BASE + 2} width={Math.max(0.5, b.width - 1).toFixed(1)} height="9" />
            ))}
            {groups.flatMap((g) => g.rows.flatMap((p) => p.fulfillments.map((f) => (
              <path class={`book-mark book-${p.prophecy.book_id}`} data-arc={p.id} data-topic={g.id} d={arcPath(p.prophecy, f)} />
            ))))}
          </svg>
          <figcaption>
            <span>{t('st.ot')}</span>
            <span>{t('st.nt')}</span>
          </figcaption>
        </figure>
        <GroupChips
          label={t('pr.topic')}
          all={t('pr.allTopics')}
          groups={groups.map((g) => ({ id: g.id, name: g.name, count: g.rows.length }))}
        />

        {groups.map((g) => (
          <Section title={g.name} group={g.id}>
            {g.rows.map((p) => (
              <ExpandRow
                id={p.id}
                cover={<ScenePicture kind="prophecies" id={p.id} book={p.prophecy.book_id} cls="person-day" />}
                name={p.title}
                attrs={{ 'data-prophecy': p.id }}
                line={
                  <span class="pr-refs">
                    <RefTile passage={p.prophecy} /> <span class="fl-arrow" aria-hidden="true">→</span>
                    <span class="sr-only"> {t('pr.fulfilledIn')} </span>
                    {p.fulfillments.map((f) => <><RefTile passage={f} />{' '}</>)}
                  </span>
                }
              >
                <ProphecyPassage what={t('pr.theProphecy')} passage={p.prophecy} />
                {p.fulfillments.map((f) => (
                  <ProphecyPassage what={g.id === 'endtimes' ? t('pr.inNt') : t('pr.fulfilledHead')} passage={f} />
                ))}
                {p.explanation && (
                  <p class="fl-note">
                    <InlineRefs text={p.explanation} />
                  </p>
                )}
                <TopicRow itemType="prophecy" itemId={p.id} />
              </ExpandRow>
            ))}
          </Section>
        ))}
      </div>
    </Layout>,
  );
});

// ---------- /paralleller ----------

const passagesOf = (p: GospelParallel) => GOSPELS.flatMap((g) => (p.passages?.[g] ? [{ ...p.passages[g], gospel: g }] : []));
const passageLabel = (p: GospelParallelPassage) => verseRefLabel(p.book_id, p.chapter, p.verse_start, p.verse_end);

r.get('/paralleller', async (c) => {
  const t = tFor(c);
  const parallels = await getGospelParallels();
  const sections = (await getGospelParallelSections())
    .map((s) => ({ id: s.id, name: s.name, rows: parallels.filter((p) => p.section_id === s.id) }))
    .filter((s) => s.rows.length > 0);

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.parallels, title: t('nav.parallels'), sub: t('pa.events', { n: parallels.length }) })}
      wide
      title={`${t('pa.title')} — FLOGVIT.bible`}
      description={t('pa.meta')}
      styles={[FELLES_CSS, 'parallels.css', PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS]}
    >
      <div class="fl-page pa-page" data-live-list>
        <GroupChips
          label={t('common.allParts')}
          all={t('common.allParts')}
          groups={sections.map((s) => ({ id: s.id, name: s.name, count: s.rows.length }))}
        />
        <div class="pa-head" aria-hidden="true">
          {GOSPELS.map((g, i) => (
            <span>
              <Cover book={40 + i} />
              <span class="pa-short">{verseRefBook(40 + i)}</span>
              <span class="pa-long">{gospelName(g)}</span>
            </span>
          ))}
        </div>
        {sections.map((s) => (
          <section class="pa-section" data-group={s.id}>
            <h2>{s.name}</h2>
            {s.rows.map((p) => (
              <a class="pa-row" href={lhref(`/paralleller/${p.id}`)}>
                <span class="pa-event">
                  <ScenePicture kind="parallels" id={p.id} book={passagesOf(p)[0]?.book_id} cls="person-day" />
                  <span class="fl-row-name">{p.title}</span>
                </span>
                <span class="pa-cells">
                  {GOSPELS.map((g, i) => {
                    const passage = p.passages?.[g];
                    return passage ? (
                      <span class={`pa-cell book-${40 + i}`}>
                        <span class="sr-only">{gospelName(g)} </span>
                        {verseSpan({ startChapter: passage.chapter, startVerse: passage.verse_start, endChapter: passage.chapter, endVerse: passage.verse_end })}{' '}
                      </span>
                    ) : <span class="pa-cell is-empty" />;
                  })}
                </span>
              </a>
            ))}
          </section>
        ))}
      </div>
    </Layout>,
  );
});

/**
 * One event in the gospels that have it, and only those (#343). Everything is on
 * the page; parallels.js shows one gospel at a time on a narrow screen, or two
 * beside each other.
 */
r.get('/paralleller/:id', async (c) => {
  const t = tFor(c);
  const parallel = await getGospelParallelById(c.req.param('id'));
  if (!parallel) return c.notFound();
  const passages = passagesOf(parallel);

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({
        title: parallel.title,
        sub: passages.map(passageLabel).join(' · '),
        open: true,
        back: { href: '/paralleller', label: t('nav.parallels') },
        ...sceneBand('parallels', parallel.id, passages[0]?.book_id ?? PAGE_BOOK.parallels),
      })}
      title={`${parallel.title} — ${t('pa.title')} — FLOGVIT.bible`}
      description={(parallel.notes && metaText(parallel.notes)) || t('pa.meta')}
      wide
      styles={[...DETAIL_STYLES, 'parallels.css', PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS, 'parallels.js']}
    >
      <div class="container">
        {parallel.notes && <p class="fl-note"><InlineRefs text={parallel.notes} /></p>}
        <div class="pa-choice" data-parallel-choice hidden>
          <div class="pa-tabs" role="group" aria-label={t('pa.gospel')}>
            {passages.map((p) => (
              <button type="button" class={`pa-tab book-${p.book_id}`} aria-pressed="false" data-gospel={p.gospel}>
                <span class="pa-tab-name">{gospelName(p.gospel)}</span>
                <span class="pa-tab-ref">{passageLabel(p).replace(/^\D+/, '')}</span>
              </button>
            ))}
          </div>
          {passages.length > 1 && (
            <label class="pa-two">
              {t('pa.twoSideBySide')}
              <input type="checkbox" role="switch" data-parallel-two />
            </label>
          )}
        </div>
        <div class="pa-texts">
          {passages.map((p) => (
            <section class="pa-text" data-gospel={p.gospel}>
              <h2 class="pa-gospel"><Cover book={p.book_id} /> {gospelName(p.gospel)}</h2>
              <RunningVerses
                bookId={p.book_id}
                chapter={p.chapter}
                start={p.verse_start}
                end={p.verse_end}
                max={Infinity}
              />
              <a class="fl-link" href={lhref(verseUrl(p.book_short_name || '', p.chapter, p.verse_start, p.verse_end))}>
                {t('pa.readIn', { ref: verseRefName(p.book_id, p.chapter) })}
              </a>
            </section>
          ))}
        </div>
      </div>
    </Layout>,
  );
});

// ---------- /tidslinje ----------

/** What happened, under the year it did. A row opens to the story and the passages. */
function EventRows({ events, minorToo }: { events: TimelineEvent[]; minorToo?: boolean }) {
  return (
    <>
      {events.map((e, i) => {
        const major = minorToo || e.importance === 'major';
        return (
          <>
            {e.year_display && e.year_display !== events[i - 1]?.year_display && (
              <h2 class={major || events.slice(i).some((x) => x.year_display === e.year_display && x.importance === 'major') ? 'tl-year' : 'tl-year is-minor'}>
                {e.year_display}
              </h2>
            )}
            <ExpandRow id={e.id} cover={<ScenePicture kind="events" id={e.id} cls="person-day" />} name={e.title} minor={!major}>
              {e.description && <p class="tl-text">{e.description}</p>}
              <p class="tl-refs">
                {(e.references ?? []).map((ref) => (
                  <a class="fl-link" href={lhref(verseUrl(ref.book_short_name || '', ref.chapter, ref.verse_start, ref.verse_end))}>
                    {verseRefLabel(ref.book_id, ref.chapter, ref.verse_start, ref.verse_end)}
                  </a>
                ))}
              </p>
            </ExpandRow>
          </>
        );
      })}
    </>
  );
}

/** The creation has no year; it is given the height of this many. */
const WITHOUT_YEARS = 160;
const yearsOf = (events: TimelineEvent[]) => {
  const years = events.map((e) => e.year).filter((y) => y !== null);
  return years.length ? Math.max(...years) - Math.min(...years) : WITHOUT_YEARS;
};

/** So many of the important events are seen in a layer on a wide screen, and so many when it opens. */
const SEEN = 3;
const OPENED = 8;

/** A period as a layer in the ground: the longer it was, the thicker. It opens to the important events. */
function Layer({ id, name, events }: { id: string; name: string; events: TimelineEvent[] }) {
  const t = tCtx();
  const cover = periodCover(id);
  const major = events.filter((e) => e.importance === 'major');
  return (
    <details class={`tl-layer ${clothClass(cover)}`} style={`--years:${yearsOf(events)}`}>
      <summary>
        <span class="tl-layer-in">
          <CoverArt book={cover} />
          <span class="tl-layer-name">
            <span class="tl-name">{name}</span>
            <span class="tl-line">{`${periodYears(t, events)} · ${t('tl.count', { n: events.length })}`}</span>
          </span>
          <span class="tl-seen" aria-hidden="true">
            {major.slice(0, SEEN).map((e) => (
              <span>
                {e.title}
                <span>{e.year_display}</span>
              </span>
            ))}
          </span>
        </span>
      </summary>
      <div class="tl-open">
        <div class="tl-events">
          {major.slice(0, OPENED).map((e) => (
            <a class="tl-event" href={lhref(`/tidslinje/${id}#${e.id}`)}>
              <ScenePicture kind="events" id={e.id} cls="person-theme" later />
              <span class="tl-event-text">
                <span class="fl-row-name">{e.title}</span>
                {e.year_display && <span class="fl-row-end">{e.year_display}</span>}
              </span>
            </a>
          ))}
        </div>
        <p class="tl-ways">
          <a class="fl-link" href={lhref(`/tidslinje/${id}`)}>{t('tl.allIn', { n: events.length })}</a>
          <a class="fl-link" href={lhref(`/tidslinje/vandring#${id}`)}>{t('walk.there')}</a>
        </p>
      </div>
    </details>
  );
}

/** /tidslinje: the periods as layers, or what a search finds in all of them. */
r.get('/tidslinje', async (c) => {
  const t = tFor(c);
  const query = c.req.query('q')?.trim() ?? '';
  const { periods, events } = await getBibleTimeline();
  const hits = query ? find(events, query, (e) => e.title, (e) => (e.description ?? '').toLowerCase()) : [];
  const band = (
    <Band book={PAGE_BOOK.timeline} title={t('nav.timeline')} sub={
      <>
        {t('tl.count', { n: events.length })}
        <span class="only-wide">. {t('tl.taller')}</span>
      </>
    }>
      <a class="tl-walk" href={lhref('/tidslinje/vandring')}>
        <Icon name="play" size={18} />
        {t('walk.title')}
      </a>
      <a class="tl-walk" href={lhref(HOLY_WEEK_PATH)}>
        <Icon name="play" size={18} />
        {t('week.title')}
      </a>
      <a class="tl-walk" href={lhref(JERUSALEM_PATH)}>
        <Icon name="city" size={18} />
        {t('jeru.title')}
      </a>
      <a class="tl-walk" href={lhref(BOOK_ROAD_PATH)}>
        <Icon name="scroll" size={18} />
        {t('road.title')}
      </a>
      <a class="tl-walk" href={lhref('/tidslinje/samtidige')}>
        <Icon name="bars" size={18} />
        {t('life.title')}
      </a>
    </Band>
  );
  // No typing ahead: the answer takes the place of the layers.
  const search = <SearchField action="/tidslinje" query={query} placeholder={t('tl.searchAmong', { n: events.length })} />;

  return c.html(
    <Layout {...layoutProps(c)} wide
      book={PAGE_BOOK.timeline}
      band={band}
      title={`${t('tl.title')} — FLOGVIT.bible`}
      description={t('tl.meta')}
      noindex={query.length > 0}
      styles={[FELLES_CSS, 'timeline.css', PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS]}
    >
      {query ? (
        <div class="fl-page" data-live-list>
          {search}
          <ListResult>
            <Hits query={query} n={hits.length} none={t('tl.noMatch')} />
            <EventRows events={hits} minorToo />
          </ListResult>
        </div>
      ) : (
        <>
          <div class="tl-find">{search}</div>
          <div class="tl-layers">
            {periods.map((p) => {
              const own = events.filter((e) => e.period_id === p.id);
              return own.length > 0 && <Layer id={p.id} name={p.name} events={own} />;
            })}
          </div>
        </>
      )}
    </Layout>,
  );
});

/** The timeline as a road to walk. It must stand before `/tidslinje/:period`. */
r.get('/tidslinje/vandring', async (c) => {
  const t = tFor(c);
  const { stops, periods } = await walkWords(t);
  const [first] = stops;
  if (!first) return c.notFound();
  return c.html(
    <Layout {...layoutProps(c)}
      book={PAGE_BOOK.timeline}
      band={<Walk stops={stops} periods={periods} />}
      title={`${t('walk.title')} — FLOGVIT.bible`}
      description={t('walk.meta')}
      shareCard={roadShareCard('walk', c.get('locale'))}
      styles={['walk.css']}
      scripts={['walk.js']}
    >
      <WalkEnd first={first.id} />
    </Layout>,
  );
});

/** Who lived at the same time, in the whole Bible. Before `/tidslinje/:period` too. */
r.get('/tidslinje/samtidige', async (c) => {
  const t = tFor(c);
  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.timeline, title: t('life.title'), sub: t('life.sub'), back: { href: '/tidslinje', label: t('nav.timeline') } })}
      wide
      title={`${t('life.title')} — FLOGVIT.bible`}
      description={t('life.meta')}
      styles={[FELLES_CSS, 'lifetimes.css']}
      scripts={['lifetimes.js']}
    >
      <Lifetimes />
    </Layout>,
  );
});

/** One of the times, with everyone we have a page for. */
r.get('/tidslinje/samtidige/:era', async (c) => {
  const t = tFor(c);
  const era = ERAS.find(({ id }) => id === c.req.param('era'));
  if (!era) return c.notFound();
  const name = t(`life.era.${era.id}`);
  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: era.book, title: name, sub: t('life.title'), back: { href: '/tidslinje/samtidige', label: t('life.title') } })}
      wide
      title={`${name} — ${t('life.title')} — FLOGVIT.bible`}
      description={`${name}. ${t('life.meta')}`}
      styles={[FELLES_CSS, 'lifetimes.css']}
      scripts={['lifetimes.js']}
    >
      <Lifetimes only={era} />
    </Layout>,
  );
});

/** One period: the important events, and the rest when the reader asks for them. */
r.get('/tidslinje/:period', async (c) => {
  const t = tFor(c);
  const { periods, events } = await getBibleTimeline();
  const at = periods.findIndex((p) => p.id === c.req.param('period'));
  const period = periods[at];
  if (!period) return c.notFound();
  const own = events.filter((e) => e.period_id === period.id);
  const next = periods[at + 1];

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({
        book: periodCover(period.id),
        title: period.name,
        sub: `${periodYears(t, own)} · ${t('tl.count', { n: own.length })}`,
        back: { href: '/tidslinje', label: t('nav.timeline') },
      })}
      wide
      title={`${period.name} — ${t('tl.title')} — FLOGVIT.bible`}
      description={`${period.name}. ${period.description ?? ''}`}
      styles={[FELLES_CSS, 'timeline.css', PEOPLE_CSS, SCENES_CSS]}
      scripts={[FELLES_JS]}
    >
      <div class="fl-page tl-period" data-live-list>
        <div class="fl-head">
          <a class="fl-link" href={lhref(`/tidslinje/vandring#${period.id}`)}>{t('walk.there')}</a>
          <label class="tl-all">
            <input type="checkbox" class="tl-all-box" /> {t('fl.showAll', { n: own.length })}
          </label>
        </div>
        <EventRows events={own} />
        {next && (
          <a class="fl-action fl-wide" href={lhref(`/tidslinje/${next.id}`)}>{next.name}</a>
        )}
      </div>
    </Layout>,
  );
});

// ---------- /statistikk ----------

// Tusenskille med tynt mellomrom (nb-NO), deterministisk.
function nf(n: number): string {
  return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
}

r.get('/statistikk', async (c) => {
  const t = tFor(c);
  const bible = normalizeBibleId(c.req.query('bible')) || (await defaultBibleForLanguage());
  const stats = await getBibleStatistics(bible);
  const topWords = await getTopWords(bible, 100, false);
  const ot = stats.books.filter((b) => b.testament === 'OT');
  const nt = stats.books.filter((b) => b.testament === 'NT');

  function statCard(value: number, label: string) {
    return (
      <div class="stat-card">
        <div class="stat-value">{nf(value)}</div>
        <div class="stat-label">{label}</div>
      </div>
    );
  }
  function bookRows(books: typeof stats.books) {
    return books.map((b) => (
      <tr>
        <td>
          <a href={lhref(`/${toUrlSlug(b.shortName)}/1`)}>{b.bookName}</a>
        </td>
        <td class="num">{nf(b.chapters)}</td>
        <td class="num">{nf(b.verses)}</td>
        <td class="num">{nf(b.words)}</td>
        <td class="num">{nf(b.originalWords)}</td>
      </tr>
    ));
  }

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.statistics, title: t('nav.statistics') })}
      title={`${t('st.title')} — FLOGVIT.bible`}
      description={t('st.meta')}
      styles={['overview.css']}
      scripts={['statistics.js']}
    >
      <div class="overview-main">
        <div class="container">
          <section class="overview-section">
            <h2>{t('st.overview')}</h2>
            <div class="stat-grid">
              {statCard(stats.totalBooks, t('st.books'))}
              {statCard(stats.totalChapters, t('st.chapters'))}
              {statCard(stats.totalVerses, t('st.verses'))}
              {statCard(stats.totalWords, t('st.words'))}
            </div>
            {ot.length > 0 && nt.length > 0 && (
              <div class="stat-comparison">
                <div class="stat-comparison-card">
                  <h3>{t('st.ot')}</h3>
                  <div class="stat-comparison-row"><span>{t('st.books')}</span><span>{nf(stats.otBooks)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.chapters')}</span><span>{nf(stats.otChapters)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.verses')}</span><span>{nf(stats.otVerses)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.words')}</span><span>{nf(stats.otWords)}</span></div>
                </div>
                <div class="stat-comparison-card">
                  <h3>{t('st.nt')}</h3>
                  <div class="stat-comparison-row"><span>{t('st.books')}</span><span>{nf(stats.ntBooks)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.chapters')}</span><span>{nf(stats.ntChapters)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.verses')}</span><span>{nf(stats.ntVerses)}</span></div>
                  <div class="stat-comparison-row"><span>{t('st.words')}</span><span>{nf(stats.ntWords)}</span></div>
                </div>
              </div>
            )}
          </section>

          <section class="overview-section">
            <h2>{t('st.books')}</h2>
            <div class="stat-table-wrap">
              <table class="stat-table">
                <thead>
                  <tr>
                    <th>{t('st.book')}</th>
                    <th class="num">{t('st.chapters')}</th>
                    <th class="num">{t('st.verses')}</th>
                    <th class="num">{t('st.words')}</th>
                    <th class="num">{t('u.originalText')}</th>
                  </tr>
                </thead>
                <tbody>
                  {bookRows(ot)}
                  {bookRows(nt)}
                </tbody>
              </table>
            </div>
          </section>

          <section class="overview-section">
            <h2>{t('st.frequentWords')}</h2>
            <div class="stat-word-tabs" role="group" aria-label={t('st.wordSource')}>
              <button type="button" class="stat-word-tab active" data-wordtab="translation" aria-pressed="true">
                {t('rd.rendering')}
              </button>
              <button type="button" class="stat-word-tab" data-wordtab="hebrew" aria-pressed="false">
                {t('lang.hebrew')}
              </button>
              <button type="button" class="stat-word-tab" data-wordtab="greek" aria-pressed="false">
                {t('lang.greek')}
              </button>
            </div>
            <ol class="stat-word-list" id="stat-words" data-bible={bible}>
              {topWords.map((w) => (
                <li class="stat-word-item">
                  <a class="stat-word" href={lhref(`/sok?q=${encodeURIComponent(w.word)}`)} rel="nofollow">{w.word}</a>
                  <span class="stat-word-count">{nf(w.count)}</span>
                </li>
              ))}
            </ol>
          </section>
        </div>
      </div>
    </Layout>,
  );
});

export default r;
