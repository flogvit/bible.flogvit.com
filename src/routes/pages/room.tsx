// /skjerm/<id>: the page behind the QR code on the large screen (#578, docs/claude/skjerm.md). No account
// and no app; a reader chooses language and edition at the top. The page is outside the page cache,
// for a room that has ended is gone at once (page-cache.ts).

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { languageEdition, type BibleEdition } from '../../lib/bible.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { editionGroups, editionLanguage, OWN_NAMES, ourEditions } from '../../lib/edition-groups.ts';
import { layoutProps, LOCALE_NAMES, LOCALES, lhref, tFor } from '../../lib/i18n.ts';
import { roomItem } from '../../lib/room-items.ts';
import { roomOf } from '../../lib/rooms.ts';
import { banded } from '../../views/cover.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { FIGURES_CSS } from '../../views/figures.tsx';
import { Icon } from '../../views/icons.tsx';
import { Layout } from '../../views/layout.tsx';
import { PEOPLE_CSS } from '../../views/person.tsx';
import { editionOf, readable, RoomView } from '../../views/room.tsx';
import { SCENES_CSS } from '../../views/story.tsx';
import { shownFrom } from '../api/rooms.ts';

const r = new Hono<AppEnv>();

r.get('/skjerm/:id', async (c) => {
  const t = tFor(c);
  const props = layoutProps(c);
  const id = c.req.param('id');
  const room = await roomOf(id);
  c.header('Cache-Control', 'private, no-store');
  const page = { ...props, noindex: true, title: `${t('room.title')} — FLOGVIT.bible`, description: t('room.meta'), styles: [FELLES_CSS, PEOPLE_CSS, SCENES_CSS, FIGURES_CSS, 'room.css'] };
  // Unknown and ended are the same answer: whoever tries addresses learns nothing.
  if (!room) {
    return c.html(
      <Layout {...page} {...banded({ book: PAGE_BOOK.room, title: t('room.over') })}>
        <div class="rm-page">
          <p>{t('room.overText')}</p>
          <p><a class="fl-action is-main" href={lhref('/')}>{t('sh.exploreBible')}</a></p>
        </div>
      </Layout>,
      404,
    );
  }

  const [edition, standard, editions, shown] = await Promise.all([editionOf(c.req.query('bible')), languageEdition(), readable(), shownFrom(room, 0)]);
  const last = roomItem(room.shown.at(-1) ?? '');
  const label = (e: BibleEdition) => OWN_NAMES[e.id] ?? e.name_native;
  const nameOf = (id: string) => { const e = editions.find((x) => x.id === id); return e && label(e); };
  const Choice = ({ e }: { e: BibleEdition }) => <option value={e.id} selected={e.id === edition} lang={editionLanguage(e) || undefined}>{label(e)}</option>;
  const ours = ourEditions(editions, props.locale);
  return c.html(
    <Layout {...page} {...banded({ book: PAGE_BOOK.room, title: t('room.title') })} scripts={['room.js']}>
      <div class="rm-page" data-room={id} data-shown={JSON.stringify(shown)}>
        <details class="rm-choose">
          <summary>
            <span>{LOCALE_NAMES[props.locale]}</span>
            {/* The edition of the language goes without saying. */}
            <span data-room-edition-name data-proper-names hidden={edition === standard}>{nameOf(edition)}</span>
            <Icon name="down" size={18} />
          </summary>
          <form action={lhref(`/skjerm/${id}`)}>
          <label>
            <span>{t('room.language')}</span>
            <select data-room-language>
              {LOCALES.map((l) => <option value={l} lang={l} selected={l === props.locale}>{LOCALE_NAMES[l]}</option>)}
            </select>
          </label>
          <label>
            <span>{t('rd.edition')}</span>
            <select name="bible" data-room-edition data-proper-names>
              <optgroup label="FLOGVIT.bible">{ours.map((e) => <Choice e={e} />)}</optgroup>
              {editionGroups(editions.filter((e) => !ours.includes(e)), props.locale, t).map((g) => (
                <optgroup label={g.name}>{g.editions.map((e) => <Choice e={e} />)}</optgroup>
              ))}
            </select>
          </label>
          </form>
        </details>

        <p class="rm-state" role="status" data-room-state>{last ? t('room.isNow') : t('room.nothing')}</p>
        <div data-room-view>{last && <RoomView item={last} edition={edition} large={false} />}</div>
        <noscript><p>{t('room.noScript')}</p></noscript>

        <section class="rm-list" data-room-list hidden>
          <h2>{t('room.list')}</h2>
          <ol reversed></ol>
        </section>
        <button type="button" class="rm-now" data-room-now hidden><b>{t('room.toNow')}</b> <span></span></button>
      </div>
    </Layout>,
  );
});

export default r;
