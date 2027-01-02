// Jerusalem through the ages (#622, docs/claude/jerusalem.md).

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { layoutProps, tFor } from '../../lib/i18n.ts';
import { jerusalemWords } from '../../lib/jerusalem.ts';
import { JERUSALEM_PATH } from '../../lib/jerusalem-path.ts';
import { roadShareCard } from '../../lib/share-card.ts';
import { Jerusalem, JerusalemEnd } from '../../views/jerusalem.tsx';
import { Layout } from '../../views/layout.tsx';

const r = new Hono<AppEnv>();
/** The book that gave the city its name as the city of David: the page has its colour. */
const SAMUEL = 10;

r.get(JERUSALEM_PATH, async (c) => {
  const t = tFor(c);
  const props = layoutProps(c);
  const times = await jerusalemWords(t);
  if (times.length < 2) return c.notFound();
  return c.html(
    <Layout {...props}
      book={SAMUEL}
      band={<Jerusalem times={times} />}
      title={`${t('jeru.title')} — FLOGVIT.bible`}
      description={t('jeru.meta')}
      shareCard={roadShareCard('jerusalem', props.locale)}
      styles={['walk.css', 'jerusalem.css']}
      scripts={['jerusalem.js']}
    >
      <JerusalemEnd />
    </Layout>,
  );
});

export default r;
