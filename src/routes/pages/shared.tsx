// Delt manuskript eller leseplan — /delt/<token> (#15, del 1, #570).
//
// Leseren trenger IKKE konto: lenken er tilgangen. Siden er derfor SSR uten
// sesjon, og manuskriptet hentes med tokenet alene (lib/shares.ts).
//
// Tre ting følger av at dette er en capability-URL:
//
//   1. `noindex` — en hemmelig lenke skal ikke havne i en søkeindeks. Den står
//      heller ikke i sitemapen (lib/sitemap-paths.ts lister bare faste sider).
//   2. UTENFOR mikrocachen (page-cache.ts). En cachet kopi ville overlevd at
//      eieren trakk tilbake lenken — inntil en time med den nye TTL-en (#19).
//   3. Ingen liste, ingen søk, ingen «neste». Tokenet er den eneste veien inn.
//
// Innholdet er BRUKERTEKST og rendres med den samme markdown-/referanse-
// rendereren som resten av appen (views/markdown.tsx → InlineRefs), altså aldri
// som rå HTML.

import { Hono } from 'hono';
import type { AppEnv } from '../../lib/session.ts';
import { Layout } from '../../views/layout.tsx';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { banded } from '../../views/cover.tsx';
import { Markdown } from '../../views/markdown.tsx';
import { layoutProps, tCtx, tFor, lhref } from '../../lib/i18n.ts';
import { SharedCollectionPage } from '../../views/shared-collection.tsx';
import { SharedPlanPage } from '../../views/shared-plan.tsx';
import { resolveShare, sharedContent } from '../../lib/shares.ts';

const r = new Hono<AppEnv>();

const Explore = () => <p class="user-note"><a href={lhref('/')}>{tCtx()('sh.exploreBible')}</a></p>;

r.get('/delt/:token', async (c) => {
  const t = tFor(c);
  const token = c.req.param('token');
  const shared = await resolveShare(token);
  // Ukjent, tilbaketrukket og slettet gir samme svar: 404. Et eget «trukket
  // tilbake» ville bekreftet at tokenet en gang var gyldig.
  if (!shared) return c.notFound();

  // `no-store`: uten en Cache-Control kan leseren (og enhver mellomtjener)
  // heuristisk beholde en kopi, og da ville en tilbaketrukket lenke fortsatt
  // vist teksten hos mottakeren. Det er samme grunn som at siden står utenfor
  // mikrocachen — tilbaketrekking skal virke overalt, med en gang.
  c.header('cache-control', 'private, no-store');
  if ('plan' in shared) return c.html(<SharedPlanPage {...layoutProps(c)} plan={shared.plan} from={token} />);

  if ('collection' in shared) return c.html(<SharedCollectionPage {...layoutProps(c)} collection={shared.collection} base={`/delt/${token}`} foot={<Explore />} />);

  const title = shared.manuscript.title?.trim() || t('is.untitled');
  return c.html(
    <Layout {...layoutProps(c)}
      title={`${title} — FLOGVIT.bible`}
      description={t('sh.meta')}
      noindex
      {...banded({ book: PAGE_BOOK.manuscripts, title, sub: t('sh.sharedNote') })}
      styles={['user.css', 'mine.css']}
    >
      <div class="user-main">
        <div class="reading-container">
          <article class="devotional-article">
            <Markdown quotes text={sharedContent(shared.manuscript)} />
          </article>
          <Explore />
        </div>
      </div>
    </Layout>,
  );
});

/** One part of a book or a series (#688). */
r.get('/delt/:token/:at{[1-9][0-9]*}', async (c) => {
  const token = c.req.param('token');
  const shared = await resolveShare(token);
  const at = Number(c.req.param('at'));
  if (!shared || !('collection' in shared) || at > shared.collection.parts.length) return c.notFound();
  c.header('cache-control', 'private, no-store');
  return c.html(<SharedCollectionPage {...layoutProps(c)} collection={shared.collection} base={`/delt/${token}`} at={at} foot={<Explore />} />);
});

export default r;
