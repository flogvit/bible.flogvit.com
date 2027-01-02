// Holy Week, hour by hour (#620, docs/claude/holy-week.md): the same road as the walk through time,
// with days and hours on it instead of years.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { layoutProps, tFor } from '../../lib/i18n.ts';
import { roadShareCard } from '../../lib/share-card.ts';
import { weekWords } from '../../lib/walk-words.ts';
import { Layout } from '../../views/layout.tsx';
import { HOLY_WEEK_PATH, Walk, WeekEnd } from '../../views/walk.tsx';

const r = new Hono<AppEnv>();

r.get(HOLY_WEEK_PATH, async (c) => {
  const t = tFor(c);
  const { stops, periods } = await weekWords(t);
  if (!stops.length) return c.notFound();
  return c.html(
    <Layout {...layoutProps(c)}
      book={PAGE_BOOK.timeline}
      band={<Walk stops={stops} periods={periods} road="week" />}
      title={`${t('week.title')} — FLOGVIT.bible`}
      description={t('week.meta')}
      shareCard={roadShareCard('week', c.get('locale'))}
      styles={['walk.css']}
      scripts={['walk.js']}
    >
      <WeekEnd />
    </Layout>,
  );
});

export default r;
