// «My verses» (#351): favourites, notes, topics and lists in one list. The four
// old addresses show it with their own choice made.
//
// The server makes the list from the synced copy; user.js makes it again from
// the browser's, with the same code (public/js/mine.js).

import { Hono } from 'hono';
import type { Context } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv, SessionUser } from '../../lib/session.ts';
import { bookName, booksData } from '../../lib/books-data.ts';
import { PERSON_ID_ALIASES } from '../../lib/person-id-aliases.ts';
import {
  getDayById, getNumberSymbolismByNumber, getPersonData, getProphecyById, getReadingPlanById, getThemeByName, themeTitle,
} from '../../lib/bible.ts';
import { layoutProps, lhref, tFor, type MessageKey } from '../../lib/i18n.ts';
import { chapterReader } from '../../lib/passages.ts';
import { getUserItems, getUserSingleton } from '../../lib/user-data.ts';
import { verseRefMarks } from '../../lib/verse-ref-label.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { banded } from '../../views/cover.tsx';
import { Icon } from '../../views/icons.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { Layout } from '../../views/layout.tsx';
import { Mine } from '../../views/mine.tsx';
// @ts-expect-error — shared client module without types
import { collectMine, countMine, mineHtml, refsOf, MINE_VIEWS } from '../../../public/js/mine.js';

const r = new Hono<AppEnv>();

type View = 'all' | 'favorites' | 'notes' | 'topics' | 'lists';
const CHIPS: [View, MessageKey][] = [
  ['all', 'common.all'],
  ['favorites', 'nav.favorites'],
  ['notes', 'nav.notes'],
  ['topics', 'nav.topicsMine'],
  ['lists', 'my.lists'],
];

interface Kept {
  favorites?: unknown[];
  notes?: unknown[];
  topics?: { itemTopics?: { itemType: string; itemId: string }[] } | null;
  verseLists?: { id: string; name: string }[];
}

async function keptBy(user: SessionUser | null): Promise<Kept> {
  if (!user?.plus) return {};
  const [favorites, notes, topics, verseLists] = await Promise.all([
    getUserItems(user.id, 'favorites'),
    getUserItems(user.id, 'notes'),
    getUserSingleton<Kept['topics']>(user.id, 'topics'),
    getUserItems<{ id: string; name: string }>(user.id, 'verseLists'),
  ]);
  return { favorites, notes, topics, verseLists };
}

/** What the reader has marked with a topic besides verses, by the name it has on its own page. */
async function itemNames(topics: Kept['topics']): Promise<Record<string, string>> {
  const out: Record<string, string> = {};
  const items = new Map((topics?.itemTopics ?? []).map((i) => [`${i.itemType}:${i.itemId}`, i]));
  const nameOf = async (type: string, id: string): Promise<string | undefined> => {
    switch (type) {
      case 'person': return (await getPersonData(PERSON_ID_ALIASES[id] ?? id))?.name;
      case 'theme': {
        const theme = await getThemeByName(id);
        return theme && themeTitle(theme);
      }
      case 'day': return (await getDayById(id))?.name;
      case 'number-symbolism': return (await getNumberSymbolismByNumber(Number(id))) ? id : undefined;
      case 'prophecy': return (await getProphecyById(id))?.title;
      case 'readingplan': return (await getReadingPlanById(id))?.name;
    }
  };
  for (const [key, i] of items) {
    const name = await nameOf(i.itemType, i.itemId);
    if (name) out[key] = name;
  }
  return out;
}

async function textsOf(refs: { bookId: number; chapter: number; verses: number[] }[]) {
  const read = await chapterReader();
  const texts = new Map<string, string>();
  for (const ref of refs) {
    for (const v of await read(ref.bookId, ref.chapter)) {
      if (ref.verses.includes(v.verse)) texts.set(`${ref.bookId}-${ref.chapter}-${v.verse}`, v.text);
    }
  }
  return texts;
}

async function page(c: Context<AppEnv>, show: View | 'list', listId?: string) {
  const t = tFor(c);
  const props = layoutProps(c);
  const kept = await keptBy(c.var.user);
  const books = booksData.map((b) => [b.short_name.toLowerCase(), b.id, bookName(b)] as const);
  const marks = verseRefMarks();
  const mine = collectMine(kept, books);
  const names = await itemNames(kept.topics);
  const counts = countMine(mine) as Record<View, number>;
  const result = mineHtml(mine, { show, listId }, {
    t, books, marks, href: lhref, texts: await textsOf(refsOf(mine.places)), itemNames: names, edit: false,
  }) as { count: string; html: string };
  const list = kept.verseLists?.find((l) => l.id === listId);
  const heading = show === 'list' ? (list?.name ?? t('nav.verseLists')) : t('nav.myVerses');

  return c.html(
    <Layout {...props} wide noindex={show === 'list'}
      {...banded({
        book: PAGE_BOOK.myVerses,
        title: heading,
        back: show === 'list' ? { href: '/lister', label: t('nav.verseLists') } : undefined,
        named: show === 'list',
      })}
      title={`${show === 'all' || show === 'list' ? heading : `${t(CHIPS.find(([v]) => v === show)![1])} · ${heading}`} — FLOGVIT.bible`}
      description={t('my.out.lead')}
      styles={[FELLES_CSS, 'mine.css']}
      scripts={['user.js']}
    >
      <Mine user={c.var.user}>
        <div data-user-page="mine" data-show={show} data-list-id={listId}
          data-books={JSON.stringify(books)} data-marks={JSON.stringify(marks)} data-item-names={JSON.stringify(names)}>
          {/* The search and the order need JavaScript: user.js shows them. */}
          <label class="sr-form mv-search" data-mv-search hidden>
            <Icon name="search" size={18} />
            <input class="sr-input" type="search" placeholder={t('my.search')} aria-label={t('my.search')} autocomplete="off" />
          </label>
          {show !== 'list' && (
            <nav class="fl-chips" aria-label={t('fl.show')}>
              {CHIPS.map(([view, name]) => (
                <a class="fl-chip" href={lhref(MINE_VIEWS[view])} aria-current={view === show ? 'page' : undefined} data-mv-view={view}>
                  {t(name)}
                  <span class="fl-chip-count"> {counts[view]}</span>
                </a>
              ))}
            </nav>
          )}
          <div class="mv-bar">
            <p class="mv-count" data-mv-count aria-live="polite">{result.count}</p>
            <button type="button" class="fl-link" data-mv-order data-recent={t('my.recent')} data-bible={t('my.bible')} hidden></button>
          </div>
          <div data-mv-list>{raw(result.html)}</div>
          {show === 'lists' && (
            <form class="mv-new" data-create-list hidden>
              <input class="mv-field" type="text" name="name" placeholder={t('u.newListPh')} aria-label={t('u.listNameAria')} />
              <button type="submit" class="fl-action">{t('u.createList')}</button>
            </form>
          )}
        </div>
      </Mine>
    </Layout>,
  );
}

for (const [view, path] of Object.entries(MINE_VIEWS) as [View, string][]) r.get(path, (c) => page(c, view));

// A list of the reader's own (#133). `noindex`: it is never the answer to a search.
r.get('/lister/:id', (c) => page(c, 'list', c.req.param('id')));

export default r;
