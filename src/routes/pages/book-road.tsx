// The road the book came (#623, docs/claude/book-road.md): the same road as the walk through time, from the stories by
// the fire to the text the reader has here.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { roadWords } from '../../lib/book-road.ts';
import { BOOK_ROAD_PATH } from '../../lib/book-road-path.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, tFor } from '../../lib/i18n.ts';
import { roadShareCard } from '../../lib/share-card.ts';
import { Layout } from '../../views/layout.tsx';
import { PEOPLE_CSS } from '../../views/person.tsx';
import { SCENES_CSS } from '../../views/story.tsx';
import { BookEnd, Walk } from '../../views/walk.tsx';

const r = new Hono<AppEnv>();

r.get(BOOK_ROAD_PATH, async (c) => {
  const t = tFor(c);
  const locale = c.get('locale');
  const { stops, periods } = await roadWords(t, locale);
  if (!stops.length) return c.notFound();
  return c.html(
    <Layout {...layoutProps(c)}
      book={PAGE_BOOK.timeline}
      band={<Walk stops={stops} periods={periods} road="book" />}
      title={`${t('road.title')} — FLOGVIT.bible`}
      description={t('road.meta')}
      shareCard={roadShareCard('book', locale)}
      styles={['walk.css', PEOPLE_CSS, SCENES_CSS, 'book-road.css']}
      scripts={['walk.js']}
    >
      <BookEnd stops={stops} />
    </Layout>,
  );
});

export default r;
