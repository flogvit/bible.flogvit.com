// Personsider: /personer (lista, #343) og /personer/:personId
// (detalj). Portert fra bibel/src/components/PersonsContent + PersonList +
// PersonContent. Forbedring: familie/relaterte slås opp server-side (gamle
// appen gjorde N+1 klient-fetch).

import { Hono, type Context } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { PERSON_ID_ALIASES, normalizedPersonId } from '../../lib/person-id-aliases.ts';
import { Layout } from '../../views/layout.tsx';
import { banded } from '../../views/cover.tsx';
import { InlineRefs, withoutRefCodes } from '../../views/inline-refs.tsx';
import { DETAIL_SCRIPTS, DETAIL_STYLES, DetailSection, passageStart, Places, SongsRow, TopicRow, Paragraphs } from '../../views/detail.tsx';
import { ChipRow, FELLES_CSS, FELLES_JS, LinkRow, ListResult, pageNumber, Pager, SearchBible } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { songIndex, songsTagged } from '../../lib/songs.ts';
import { getPersonData, type PersonData } from '../../lib/bible.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { metaText } from '../../lib/meta-text.ts';
import { personBook, pictureVerse } from '../../lib/person-pictures.ts';
import { DrawnFrom, Face, PEOPLE_CSS, PersonArt, PersonPicture, PersonScene } from '../../views/person.tsx';
import { SCENES_CSS, ScenePicture } from '../../views/story.tsx';
import { lifePictures, type SceneId } from '../../lib/life-pictures.ts';
import { chapterReader, passages, type Passage } from '../../lib/passages.ts';
import { ERAS, familyOf, find, namesElsewhere, groupsOf, people, personRows, ROLE_KEYS, type PersonRow, type RoleKey } from '../../lib/study-lists.ts';
import { currentIntlTag, layoutProps, tFor, lhref, tEnum, type Translator } from '../../lib/i18n.ts';
import { lifePath } from '../../views/lifetimes.tsx';
import { tCtx } from '../../lib/i18n.ts';

const r = new Hono<AppEnv>();

/**
 * Epoken er en enum-nøkkel i dataene (`exodus`, `divided-kingdom`) og lik på
 * alle språk, så etiketten hører hjemme i ordboka (#21).
 */
const eraLabel = (t: Translator, era: string) => tEnum(t, 'era.', era);

/**
 * Rollene er derimot fritekst som ALLEREDE er oversatt i dataene (382 norske
 * og 402 engelske verdier), så de skal ikke slås opp — bare få stor
 * forbokstav. Det gamle `roleLabels`-kartet dekket 12 norske nøkler og lot
 * engelsk stå med små bokstaver ved siden av norske med store.
 */
function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Shown at first, the first of them as large pictures; the rest is one press away. */
const TOP = 21;
const TILES = 9;
/** The three in the band. */
const BAND = ['david', 'ester', 'moses'];
const PAGE_SIZE = 100;

const roleLabel = (t: Translator, role: RoleKey) => t(`role.${role}`);

function PersonTiles({ rows }: { rows: PersonRow[] }) {
  const t = tCtx();
  return (
    <div class="person-tiles">
      {rows.map((p) => (
        <a href={lhref(`/personer/${p.id}`)}>
          <PersonPicture id={p.id} book={p.book} cls="person-tile" />
          <b>{p.name}</b>
          {p.mentions > 1 && <small>{t('persons.times', { n: p.mentions })}</small>}
        </a>
      ))}
    </div>
  );
}

/** `above` is God and the Holy Spirit: not rows of the list, and not counted. */
function PersonList({ rows, above }: { rows: PersonRow[]; above?: boolean }) {
  return (
    <div class="fl-list" data-list-rows={!above}>
      {rows.map((p) => (
        <LinkRow path={`/personer/${p.id}`} name={p.name} line={p.title} end={p.kind === 'god' ? undefined : p.mentions || undefined} cover={<PersonPicture id={p.id} book={p.book} />} />
      ))}
    </div>
  );
}

/**
 * /personer: the most mentioned, and a way to every other (#343). The roles and
 * the pages are paths, so a crawler reaches all 2032; the period and the search
 * are queries, made by a form.
 */
async function personList(c: Context<AppEnv>, role: RoleKey | null, page: number | null) {
  const t = tFor(c);
  const rowsOfAll = await personRows();
  const query = c.req.query('q')?.trim() ?? '';
  const asked = c.req.query('tid') ?? '';
  const era = ERAS.includes(asked) ? asked : '';

  // God and the Holy Spirit stand above the people, not among them (#449); a search finds them all the same.
  const god = rowsOfAll.filter((p) => p.kind === 'god').sort((a) => (a.id === 'gud' ? -1 : 1));
  const humans = rowsOfAll.filter((p) => p.kind !== 'god');
  const all = query && !role ? rowsOfAll : humans;

  const ofRole = role ? all.filter((p) => p.roles.includes(role)) : all;
  // The search, the role and the period work together, and every number is of what the others leave (#394).
  const alsoCalled = query ? await namesElsewhere('persons') : () => [];
  const matching = (rows: PersonRow[]) =>
    query ? find(rows, query, (p) => p.name, (p) => `${p.search} ${eraLabel(t, p.era).toLowerCase()}`, (p) => alsoCalled(p.id)) : rows;
  const inEra = matching(era ? all.filter((p) => p.era === era) : all);
  const ofRoleHits = matching(ofRole);
  const chosen = role ? inEra.filter((p) => p.roles.includes(role)) : inEra;

  const base = role ? `/personer/rolle/${role}` : '/personer';
  const top = !query && !role && !era && page === null;
  const at = page ?? 1;
  const pages = Math.ceil(chosen.length / PAGE_SIZE);
  if (at > Math.max(1, pages)) return c.notFound();
  const asQuery = new URLSearchParams({ ...(query && { q: query }), ...(era && { tid: era }) }).toString();
  const params = asQuery && `?${asQuery}`;
  const pathOf = (n: number) => {
    const path = n === 1 && role ? base : `${base}/side/${n}`;
    return `${path}${params}`;
  };
  const rows = top ? chosen.slice(0, TOP) : chosen.slice((at - 1) * PAGE_SIZE, at * PAGE_SIZE);
  const tiles = !query && !era && at === 1 ? TILES : 0;
  const title = role ? `${roleLabel(t, role)} — ${t('nav.persons')}` : t('persons.title');

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.persons, title: t('nav.persons'), sub: t('persons.count', { n: humans.length }), art: <span class="band-people" aria-hidden="true">{BAND.map((id) => <PersonArt id={id} bare />)}</span> })}
      wide
      title={`${title}${at > 1 ? ` · ${t('pub.pageN', { page: String(at) })}` : ''} — FLOGVIT.bible`}
      description={t('persons.meta')}
      noindex={query.length > 0}
      styles={[FELLES_CSS, PEOPLE_CSS]}
      scripts={[FELLES_JS]}
    >
      <div class="fl-page">
        <SearchField action={base} query={query} placeholder={t('persons.searchAmong', { n: humans.length })} />
        <ListResult>
          <ChipRow
            label={t('persons.role')}
            chips={[
              { name: t('common.all'), path: `/personer${params}`, on: !role },
              ...ROLE_KEYS.map((k) => ({
                name: roleLabel(t, k),
                count: inEra.filter((p) => p.roles.includes(k)).length,
                path: `/personer/rolle/${k}${params}`,
                on: k === role,
              })),
            ]}
          />
          {top && <PersonList rows={god} above />}
          <div class="fl-head">
            <h2 class="fl-count" data-list-count>
              {top ? t('persons.mostMentioned') : t(query ? 'fl.hits' : role === 'gruppe' ? 'persons.groupCount' : 'persons.count', { n: chosen.length })}
            </h2>
            <form class="fl-choose" action={lhref(base)} method="get">
              {query && <input type="hidden" name="q" value={query} />}
              <select class="fl-select" name="tid" aria-label={t('persons.era')} data-list-choose>
                <option value="" selected={!era}>{t('persons.allEras')}</option>
                {ERAS.map((e) => {
                  const n = ofRoleHits.filter((p) => p.era === e).length;
                  return n > 0 && <option value={e} selected={e === era}>{`${eraLabel(t, e)} (${n})`}</option>;
                })}
              </select>
              <button class="fl-action" type="submit">{t('fl.show')}</button>
            </form>
          </div>
          {chosen.length === 0 ? <p class="fl-note">{t('persons.noMatch')} <SearchBible query={query} /></p> : (
            // The one a finger has stopped at moves (live.js).
            <div data-live-list>
              {tiles > 0 && <PersonTiles rows={rows.slice(0, tiles)} />}
              <PersonList rows={rows.slice(tiles)} />
            </div>
          )}
          {top ? (
            <a class="fl-action fl-wide" href={lhref('/personer/side/1')}>{t('fl.showAll', { n: all.length })}</a>
          ) : (
            <Pager page={at} pages={pages} pathOf={pathOf} />
          )}
        </ListResult>
      </div>
    </Layout>,
  );
}

r.get('/personer', (c) => personList(c, null, c.req.query('q') || c.req.query('tid') ? 1 : null));

r.get('/personer/side/:page', (c) => {
  const page = pageNumber(c.req.param('page'));
  return page ? personList(c, null, page) : c.notFound();
});

for (const path of ['/personer/rolle/:role', '/personer/rolle/:role/side/:page'] as const) {
  r.get(path, (c) => {
    const role = ROLE_KEYS.find((k) => k === c.req.param('role'));
    const raw = (c.req.param() as { page?: string }).page;
    // The first page has one address, the short one.
    if (role && raw === '1') return c.redirect(lhref(`/personer/rolle/${role}`), 301);
    const page = pageNumber(raw ?? '1');
    return role && page ? personList(c, role, page) : c.notFound();
  });
}

const eventsTitle = (person: PersonData) =>
  person.id === 'gud' ? 'persons.godDeeds' : person.id === 'den-hellige-and' ? 'persons.spiritDeeds' : person.kind ? 'persons.events' : 'persons.life';

/** /personer/:personId — detalj. Familie/relaterte slås opp server-side. */
r.get('/personer/:personId', async (c) => {
  const t = tFor(c);
  const requested = c.req.param('personId');

  // Rettede id-er 301-er til den nye adressen (free-bible#25). Oppslaget kommer
  // FØRST: en gammel id finnes ikke i basen lenger, så uten dette ville den
  // falt til notFound() og bokmerket vært dødt.
  const alias = PERSON_ID_ALIASES[requested];
  if (alias) return c.redirect(lhref(`/personer/${alias}`), 301);

  const person = await getPersonData(requested);
  if (!person) {
    // Samme regel som over API-et: en adresse med et ordrett ø/æ/å fører til
    // personen den staver, når den translittererte id-en finnes EKSAKT.
    // `johannes-døperen` er ikke en gammel maskinskrevet id — det er formen et
    // menneske skriver inn.
    const normalized = normalizedPersonId(requested);
    if (normalized && (await getPersonData(normalized))) {
      return c.redirect(lhref(`/personer/${normalized}`), 301);
    }
    return c.notFound();
  }

  const livedAt = await lifePath(person.id);
  const who = await people();
  const one = (id?: string | null) => (id ? who([id])[0] : undefined);
  const family = await familyOf(person.id);
  const [father, mother] = [one(family.father), one(family.mother)];
  // The ones with children first, each with theirs; the others are only named.
  const partners = (family.partners ?? []).flatMap(([id, children]) => {
    const partner = one(id);
    return partner ? [{ partner, children: who(children) }] : [];
  });
  const parents = partners.filter((p) => p.children.length > 0);
  const married = partners.filter((p) => p.children.length === 0).map((p) => p.partner);
  const children = who(family.children ?? []);
  const siblings = who(family.siblings ?? []);
  const kin = new Set([father, mother, ...partners.flatMap((p) => [p.partner, ...p.children]), ...children, ...siblings].map((p) => p?.id));
  const members = who(person.members ?? []);
  const near = [...(await groupsOf(person.id)).map((g) => g.id), ...(person.relatedPersons ?? [])];
  const seeAlso = who([...new Set(near)].filter((id) => !kin.has(id) && id !== person.id && !person.members?.includes(id)));

  const read = await chapterReader();
  const scenes = await lifePictures(person.id, person.keyEvents);
  const events = await Promise.all(person.keyEvents.map(async (event, i) => ({ event, scene: scenes[i], text: (await passages(event.verses, read))[0] })));
  const places = [...new Map((person.references ?? []).map((ref) => [`${ref.bookId}-${ref.chapterId}-${ref.verseId}`, { bookId: ref.bookId, chapter: ref.chapterId, verse: ref.verseId }])).values()];
  const songs = songsTagged(await songIndex(), 'persons', person.id);
  const article = (person.article ?? []).map((part) => ({
    ...part,
    places: part.verses.map(({ bookId, chapter, verses = [] }) => ({ bookId, chapter, verse: verses[0]!, end: verses.at(-1)! })),
  }));

  const book = personBook(person);
  const self: PersonRow = one(person.id)!;
  const roles = new Intl.ListFormat(currentIntlTag(), { type: 'conjunction' }).format(person.roles);
  const being = person.kind && person.kind !== 'group';
  // A period and years are for those who lived in one.
  const when = being ? '' : person.lifespan?.replace(/^\?$/, '').replace(/ ?- ?(?=(ca\. )?\d)/, '–') || eraLabel(t, person.era);
  const longestWord = Math.max(...person.name.split(/[\s-]+/).map((word) => word.length));
  const sub = (
    <>
      {person.title}
      {when && <span class="band-line">{when}</span>}
    </>
  );

  return c.html(
    <Layout {...layoutProps(c)}
      {...banded({
        book, title: person.name, sub, open: true,
        // The figure stands beside it, so a long word is what needs a smaller letter.
        len: longestWord <= 7 ? 1 : longestWord <= 11 ? 2 : 3,
        back: { href: '/personer', label: t('nav.persons') },
        art: <><PersonScene id={person.id} /><PersonArt id={person.id} bare cls="band-person" /></>,
        children: pictureVerse(person.id) && <p class="person-from"><DrawnFrom id={person.id} /></p>,
      })}
      wide
      title={`${person.name} — FLOGVIT.bible`}
      description={metaText(person.summary)}
      styles={[...DETAIL_STYLES, PEOPLE_CSS, SCENES_CSS]}
      scripts={DETAIL_SCRIPTS}
    >
      <div class="pe-page">
        <div class="pe-about">
          {roles && <p class="dt-facts">{capitalize(roles)}</p>}
          {person.aliases && person.aliases.length > 0 && (
            <p class="dt-facts">{t(person.kind === 'god' ? 'persons.godNames' : 'pe.alsoKnownAs')} {person.aliases.join(', ')}</p>
          )}
          <p class="dt-text">
            <InlineRefs text={person.summary} />
          </p>
          {livedAt && <p><a class="fl-link" href={lhref(livedAt)}>{t('life.of')}</a></p>}
        </div>

        {/* On a phone the life in short comes before the whole story. */}
        <div class="pe-told">
          {(members.length > 0 || kin.size > 1) && (
            <div class="pe-family">
              {members.length > 0 && (
                <DetailSection title={t('persons.members')}>
                  <div class="kin kin-also">{members.map((p) => <Face person={p} />)}</div>
                </DetailSection>
              )}
              {kin.size > 1 && (<DetailSection title={t('persons.family')}>
                {(father || mother) && (
                  <>
                    <div class="kin">
                      {father && (person.id === 'jesus' ? <Face person={father} note={t('rel.fosterFather')} /> : <Face person={father} says={t('rel.father')} />)}
                      {mother && <Face person={mother} says={t('rel.mother')} />}
                    </div>
                    <span class="kin-line" aria-hidden="true"></span>
                  </>
                )}
                <div class="kin"><Face person={self} big /></div>
                {parents.length > 0 && (
                  <div class="kin-pairs">
                    {parents.map(({ partner, children }) => (
                      <div class="kin-pair">
                        <Face person={partner} says={t('rel.spouse')} />
                        <div class="kin">{children.map((p) => <Face person={p} says={t('rel.child')} />)}</div>
                      </div>
                    ))}
                  </div>
                )}
                <Kin title={t(parents.length > 0 ? 'rel.moreChildren' : 'rel.children')} rows={children} />
                <Kin title={t(parents.length > 0 ? 'rel.alsoMarriedTo' : 'rel.marriedTo')} rows={married} />
                <Kin title={t('rel.siblings')} rows={siblings} />
              </DetailSection>)}
            </div>
          )}

          {(events.length > 0 || seeAlso.length > 0) && (
            <div class="pe-life">
              {events.length > 0 && (
                <DetailSection title={t(eventsTitle(person))}>
                  <ol class="dt-path" data-live-list>
                    {events.map(({ event, scene, text }) => (
                      <Stop title={event.title} description={withoutRefCodes(event.description)} text={text} book={text?.bookId ?? event.verses[0]?.bookId ?? book} chapter={text?.verses[0]?.chapter} scene={scene} />
                    ))}
                  </ol>
                </DetailSection>
              )}
              {seeAlso.length > 0 && (
                <DetailSection title={t('persons.seeAlso')}>
                  <div class="kin kin-also">{seeAlso.map((p) => <Face person={p} />)}</div>
                </DetailSection>
              )}
            </div>
          )}

          {article.length > 0 && (
            <div class="pe-stories">
                <DetailSection title={t('persons.story')}>
                  {article.map((part) => (
                    <section class="pe-story">
                      <h3>{part.title}</h3>
                      <Paragraphs text={part.text} />
                      {part.places.length > 0 && <Places places={part.places} />}
                    </section>
                  ))}
                </DetailSection>
            </div>
          )}
        </div>

        {/* The Bible speaks of God on every page: a number of verses would be wrong. */}
        {places.length > 0 && person.kind !== 'god' && (
          <div class="pe-places">
            <DetailSection title={t('persons.mentionedIn', { n: places.length })}>
              <Places places={places} />
            </DetailSection>
          </div>
        )}

        <div class="pe-foot">
          <SongsRow songs={songs} />
          <TopicRow itemType="person" itemId={person.id} />
        </div>
      </div>
    </Layout>,
  );
});

/** More of the family, without anyone between. */
function Kin({ title, rows }: { title: string; rows: PersonRow[] }) {
  if (rows.length === 0) return null;
  return (
    <div class="kin-more">
      <h3>{title}</h3>
      <div class="kin">{rows.map((p) => <Face person={p} />)}</div>
    </div>
  );
}

/**
 * An event in a life, with the picture of what happens, and where we draw none, that of its chapter.
 * One we have no text for is not a link, and promises none (#73).
 */
function Stop({ title, description, text, book, chapter, scene }: { title: string; description: string; text?: Passage; book: number; chapter?: number; scene?: SceneId }) {
  const start = text && passageStart(text);
  const inside = (
    <>
      <ScenePicture kind={scene?.kind ?? 'stories'} id={scene?.id ?? ''} book={book} chapter={chapter} cls="person-group" />
      <span class="dt-stop-text">
        <span class="fl-row-name">{title}</span>
        {start && <span class="dt-stop-ref">{start.label}</span>}
        <span class="fl-row-line">{description}</span>
      </span>
    </>
  );
  return <li class={`book-${book}`}>{start ? <a class="dt-stop" href={lhref(start.path)}>{inside}</a> : <div class="dt-stop">{inside}</div>}</li>;
}

export default r;
