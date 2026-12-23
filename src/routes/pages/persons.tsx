// Personsider: /personer (lista, #343) og /personer/:personId
// (detalj). Portert fra bibel/src/components/PersonsContent + PersonList +
// PersonContent. Forbedring: familie/relaterte slås opp server-side (gamle
// appen gjorde N+1 klient-fetch).

import { Hono, type Context } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { PERSON_ID_ALIASES, normalizedPersonId } from '../../lib/person-id-aliases.ts';
import { Layout } from '../../views/layout.tsx';
import { Breadcrumbs } from '../../views/breadcrumbs.tsx';
import { InlineRefs } from '../../views/inline-refs.tsx';
import { ItemTagging } from '../../views/item-tagging.tsx';
import { KeyEventList } from '../../views/verse-display.tsx';
import { ChipRow, FELLES_CSS, FELLES_JS, LinkRow, ListResult, pageNumber, Pager } from '../../views/felles.tsx';
import { SearchField } from '../../views/search-field.tsx';
import { SongSection } from '../../views/songs.tsx';
import { songIndex, songsTagged } from '../../lib/songs.ts';
import {
  getPersonData,
  getBookById,
  getBookUrlSlug,
} from '../../lib/bible.ts';
import { ERAS, find, personRows, ROLE_KEYS, type PersonRow, type RoleKey } from '../../lib/study-lists.ts';
import { bookNameById } from '../../lib/books-data.ts';
import { layoutProps, tFor, lhref, tEnum, type Translator } from '../../lib/i18n.ts';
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

/** Shown at first; the rest is one press away. */
const TOP = 12;
const PAGE_SIZE = 100;

const roleLabel = (t: Translator, role: RoleKey) => t(`role.${role}`);

function PersonList({ rows }: { rows: PersonRow[] }) {
  return (
    <div class="fl-list" data-list-rows>
      {rows.map((p) => (
        <LinkRow path={`/personer/${p.id}`} name={p.name} line={p.title} end={p.mentions || undefined} />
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
  const all = await personRows();
  const query = c.req.query('q')?.trim() ?? '';
  const asked = c.req.query('tid') ?? '';
  const era = ERAS.includes(asked) ? asked : '';

  const ofRole = role ? all.filter((p) => p.roles.includes(role)) : all;
  const chosen = query
    ? find(all, query, (p) => p.name, (p) => `${p.search} ${eraLabel(t, p.era).toLowerCase()}`)
    : ofRole.filter((p) => !era || p.era === era);

  const base = role ? `/personer/rolle/${role}` : '/personer';
  const top = !query && !role && !era && page === null;
  const at = page ?? 1;
  const pages = Math.ceil(chosen.length / PAGE_SIZE);
  if (at > Math.max(1, pages)) return c.notFound();
  const pathOf = (n: number) => {
    const path = n === 1 && role ? base : `${base}/side/${n}`;
    const params = new URLSearchParams({ ...(query && { q: query }), ...(era && !query && { tid: era }) }).toString();
    return params ? `${path}?${params}` : path;
  };
  const rows = top ? chosen.slice(0, TOP) : chosen.slice((at - 1) * PAGE_SIZE, at * PAGE_SIZE);
  const title = role ? `${roleLabel(t, role)} — ${t('nav.persons')}` : t('persons.title');

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${title}${at > 1 ? ` · ${t('pub.pageN', { page: String(at) })}` : ''} — FLOGVIT.bible`}
      description={t('persons.meta')}
      noindex={query.length > 0}
      styles={[FELLES_CSS]}
      scripts={[FELLES_JS]}
    >
      <div class="reading-container">
        <Breadcrumbs
          items={role ? [{ label: t('nav.persons'), href: '/personer' }, { label: roleLabel(t, role) }] : [{ label: t('nav.persons') }]}
        />
        <h1>{t('nav.persons')}</h1>
        <SearchField action="/personer" query={query} placeholder={t('persons.searchAmong', { n: all.length })} />
        <ListResult>
          <ChipRow
            label={t('persons.role')}
            chips={[
              { name: t('common.all'), path: '/personer', on: !role && !query },
              ...ROLE_KEYS.map((k) => ({
                name: roleLabel(t, k),
                count: all.filter((p) => p.roles.includes(k)).length,
                path: `/personer/rolle/${k}`,
                on: k === role && !query,
              })),
            ]}
          />
          <div class="fl-head">
            <h2 class="fl-count" data-list-count>
              {top ? t('persons.mostMentioned') : t(query ? 'fl.hits' : 'persons.count', { n: chosen.length })}
            </h2>
            <form class="fl-choose" action={lhref(base)} method="get">
              <select class="fl-select" name="tid" aria-label={t('persons.era')} data-list-choose>
                <option value="">{t('persons.allEras')}</option>
                {ERAS.map((e) => {
                  const n = ofRole.filter((p) => p.era === e).length;
                  return n > 0 && <option value={e} selected={e === era && !query}>{`${eraLabel(t, e)} (${n})`}</option>;
                })}
              </select>
              <button class="fl-action" type="submit">{t('fl.show')}</button>
            </form>
          </div>
          {chosen.length === 0 ? <p class="fl-note">{t('persons.noMatch')}</p> : <PersonList rows={rows} />}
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

  async function lookup(
    id: string | null | undefined,
  ): Promise<{ id: string; name: string; title: string } | null> {
    if (!id) return null;
    const p = await getPersonData(id);
    return p ? { id, name: p.name, title: p.title } : null;
  }

  const familyMembers: { id: string; name: string; relation: string }[] = [];
  if (person.family) {
    const far = await lookup(person.family.father);
    if (far) familyMembers.push({ ...far, relation: t('rel.father') });
    const mor = await lookup(person.family.mother);
    if (mor) familyMembers.push({ ...mor, relation: t('rel.mother') });
    const ekte = await lookup(person.family.spouse);
    if (ekte) familyMembers.push({ ...ekte, relation: t('rel.spouse') });
    for (const id of person.family.siblings || []) {
      const m = await lookup(id);
      if (m) familyMembers.push({ ...m, relation: t('rel.sibling') });
    }
    for (const id of person.family.children || []) {
      const m = await lookup(id);
      if (m) familyMembers.push({ ...m, relation: t('rel.child') });
    }
  }

  const related: { id: string; name: string; title: string }[] = [];
  for (const id of person.relatedPersons || []) {
    const p = await lookup(id);
    if (p) related.push(p);
  }
  const songs = songsTagged(await songIndex(), 'persons', person.id);

  return c.html(
    <Layout {...layoutProps(c)}
      title={`${person.name} — FLOGVIT.bible`}
      description={person.summary.slice(0, 155)}
      styles={['persons.css']}
      scripts={['tagging.js']}
    >
      <div class="person-main">
        <div class="reading-container">
          <Breadcrumbs
            items={[
              { label: tCtx()('nav.persons'), href: '/personer' },
              { label: person.name },
            ]}
          />

          <header class="person-header">
            <h1>{person.name}</h1>
            <p class="person-title">{person.title}</p>
            {person.aliases && person.aliases.length > 0 && (
              <p class="person-aliases">{t('pe.alsoKnownAs')} {person.aliases.join(', ')}</p>
            )}
            <div class="person-meta">
              <span class="persons-era-badge">{eraLabel(t, person.era)}</span>
              {person.roles.map((role) => (
                <span class="persons-role-badge">{capitalize(role)}</span>
              ))}
              {person.lifespan && <span class="person-lifespan">{person.lifespan}</span>}
            </div>
          </header>

          <p class="person-summary">
            <InlineRefs text={person.summary} />
          </p>

          <div class="person-tagging-section">
            <ItemTagging itemType="person" itemId={person.id} />
          </div>

          <SongSection songs={songs} />

          {familyMembers.length > 0 && (
            <section class="person-family-section">
              <h2>{t('persons.family')}</h2>
              <div class="person-family-list">
                {familyMembers.map((m) => (
                  <a href={lhref(`/personer/${m.id}`)} class="person-family-member">
                    <span class="person-family-relation">{m.relation}</span>
                    <span class="person-family-name">{m.name}</span>
                  </a>
                ))}
              </div>
            </section>
          )}

          {person.keyEvents.length > 0 && (
            <section class="person-events-section">
              <h2>{t('persons.keyEvents')}</h2>
              <KeyEventList keyEvents={person.keyEvents} />
            </section>
          )}

          {person.references && person.references.length > 0 && (
            <section class="person-references-section">
              <h2>{t('persons.mentionedIn', { n: person.references.length })}</h2>
              <div class="person-ref-list">
                {person.references.map((ref) => {
                  const book = getBookById(ref.bookId);
                  const label = bookNameById(ref.bookId) || `Bok ${ref.bookId}`;
                  const slug = book ? getBookUrlSlug(book) : '';
                  return (
                    <a href={lhref(`/${slug}/${ref.chapterId}#v${ref.verseId}`)} class="person-ref-chip">
                      {label} {ref.chapterId}:{ref.verseId}
                    </a>
                  );
                })}
              </div>
            </section>
          )}

          {related.length > 0 && (
            <section class="person-related-section">
              <h2>{t('persons.related')}</h2>
              <div class="person-related-list">
                {related.map((rp) => (
                  <a href={lhref(`/personer/${rp.id}`)} class="person-related-person">
                    <span class="person-related-name">{rp.name}</span>
                    <span class="person-related-title">{rp.title}</span>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </div>
    </Layout>,
  );
});

export default r;
