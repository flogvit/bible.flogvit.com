// The places the reader walks into (#621, docs/claude/go-inside.md): the list of them, and each of them.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, tEnum, tFor } from '../../lib/i18n.ts';
import { INSIDE_PATH } from '../../lib/inside-path.ts';
import { INSIDE_PLACES, insideBy, insideCards, insideWords } from '../../lib/inside.ts';
import { insideShareCard } from '../../lib/share-card.ts';
import { banded } from '../../views/cover.tsx';
import { drawnPlace, Inside, InsideCards, InsideEnd } from '../../views/inside.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();

r.get(INSIDE_PATH, async (c) => {
  const t = tFor(c);
  const title = t('inside.title');
  return c.html(
    <Layout {...layoutProps(c)} {...banded({ book: PAGE_BOOK.inside, title, sub: t('inside.meta') })}
      title={`${title} — FLOGVIT.bible`}
      description={t('inside.meta')}
      shareCard={insideShareCard('salomos-tempel', title, c.get('locale'))}
      styles={['inside.css']}
    >
      <InsideCards cards={await insideCards(t)} />
    </Layout>,
  );
});

r.get(`${INSIDE_PATH}/:place`, async (c) => {
  const place = insideBy(c.req.param('place'));
  if (!place) return c.notFound();
  const t = tFor(c);
  const props = layoutProps(c);
  const stops = await insideWords(place, t, props.locale);
  if (!stops.length) return c.notFound();
  const name = tEnum(t, 'inside.', place.id);
  return c.html(
    <Layout {...props}
      book={place.chapter.book}
      band={<Inside place={place} stops={stops} drawn={await drawnPlace(place.id)} />}
      title={`${name} — ${t('inside.title')} — FLOGVIT.bible`}
      description={`${name}: ${tEnum(t, 'inside.', `${place.id}.from`)}. ${t('inside.meta')}`}
      shareCard={insideShareCard(place.slug, name, props.locale)}
      styles={['walk.css', 'inside.css']}
      scripts={['inside.js']}
    >
      <InsideEnd place={place} next={INSIDE_PLACES[INSIDE_PLACES.indexOf(place) + 1]} />
    </Layout>,
  );
});

export default r;
