// /kart: the lands of the Bible, and the large map that opens over any page (#422).
import { Hono } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv } from '../../lib/session.ts';
import { currentLocale, layoutProps, lhref, tFor } from '../../lib/i18n.ts';
import { overviewMap } from '../../lib/chapter-map.ts';
import { PAGE_BOOK } from '../../lib/covers.ts';
import { getBookInfoById } from '../../lib/books-data.ts';
import { verseUrl } from '../../views/verse-display.tsx';
import places from '../../lib/places.json';
import { Layout } from '../../views/layout.tsx';
import { Atlas, OpenAtlas } from '../../views/atlas.tsx';
import { banded } from '../../views/cover.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { FIGURES_CSS, FIGURES_JS } from '../../views/figures.tsx';

const r = new Hono<AppEnv>();

r.get('/kart', (c) => {
  const t = tFor(c);
  const { svg, named } = overviewMap(currentLocale(), t('fig.map'));
  const about = t('atlas.text', { n: places.length });
  return c.html(
    <Layout
      {...layoutProps(c)}
      {...banded({ book: PAGE_BOOK.map, title: t('fig.map') })}
      title={`${t('fig.map')} — FLOGVIT.bible`}
      description={about}
      styles={[FELLES_CSS, FIGURES_CSS]}
      scripts={[FIGURES_JS]}
    >
      <figure class={`fig atlas-page book-${PAGE_BOOK.map}`} data-figure>
        <p>{about}</p>
        <div class="fig-art">{raw(svg)}<OpenAtlas /></div>
        <h2 class="fig-title">{t('atlas.most')}</h2>
        <div class="figs-row">
          {named.map(({ id, name, english, first: [book, chapter, verse] }) => (
            <a class="fl-chip" href={lhref(verseUrl(getBookInfoById(book)!.short_name, chapter, verse))} data-atlas-place={id} lang={english ? 'en' : undefined}>{name}</a>
          ))}
        </div>
        <figcaption>{t('fig.mapFrom')}</figcaption>
      </figure>
      <Atlas />
    </Layout>,
  );
});

export default r;
