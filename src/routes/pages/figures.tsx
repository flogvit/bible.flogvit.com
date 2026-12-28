// /figur/<name>/<book>/<chapter>: one figure of a chapter on a page of its own
// (#409). The reading page fetches it when its button is pressed; without
// JavaScript the button leads here. Not in the search engines: what it shows
// belongs to the chapter.
import { Hono } from 'hono';
import { raw } from 'hono/html';
import type { AppEnv } from '../../lib/session.ts';
import { currentLocale, layoutProps, lhref, tFor, type Translator } from '../../lib/i18n.ts';
import { getBookInfoBySlug, type BookInfo } from '../../lib/books-data.ts';
import { getVerses } from '../../lib/bible.ts';
import { chapterMap, hasMap } from '../../lib/chapter-map.ts';
import { absoluteUrl } from '../../lib/site-url.ts';
import { toUrlSlug } from '../../lib/url-utils.ts';
import { verseRefName } from '../../lib/verse-ref-label.ts';
import { Layout } from '../../views/layout.tsx';
import { Band } from '../../views/cover.tsx';
import { FELLES_CSS } from '../../views/felles.tsx';
import { FIGURES_CSS, FIGURES_JS } from '../../views/figures.tsx';

const r = new Hono<AppEnv>();

async function MapFigure({ book, chapter, large, t }: { book: BookInfo; chapter: number; large: boolean; t: Translator }) {
  const locale = currentLocale();
  const norwegian = locale === 'nb' ? 'osnb' : locale === 'nn' ? 'osnn' : undefined;
  const text = norwegian ? (await getVerses(book.id, chapter, norwegian)).map((v) => v.text).join(' ') : '';
  const { svg, places } = chapterMap(book.id, chapter, locale, { large, text, label: (names) => `${t('fig.map')}: ${names}` });
  const at = lhref(`/${toUrlSlug(book.short_name)}/${chapter}`);
  return (
    <figure class={`fig book-${book.id}`} data-figure>
      <div class="fig-art">{raw(svg)}</div>
      {places.map((p, i) => (
        <div class="fig-place" data-place-card={i}>
          <h3 lang={p.english ? 'en' : undefined}>{p.name}</h3>
          <p data-place-text />
          <p class="fig-verses">
            {t('fig.inVerse')}
            {p.verses.map((v) => <a href={`${at}#v${v}`}>{v}</a>)}
          </p>
        </div>
      ))}
      <div class="figs-row" role="group" aria-label={t('fig.places')}>
        {places.map((p, i) => (
          <a class="fl-chip" href={`${at}#v${p.verses[0]}`} data-place={i} lang={p.english ? 'en' : undefined}>{p.name}</a>
        ))}
      </div>
      <figcaption>
        {places.some((p) => !p.sure) && `${t('fig.unsure')} `}{t('fig.mapFrom')}
      </figcaption>
    </figure>
  );
}

r.get('/figur/:name/:book/:chapter', async (c) => {
  const t = tFor(c);
  const book = getBookInfoBySlug(c.req.param('book'));
  const chapter = /^\d{1,3}$/.test(c.req.param('chapter')) ? Number(c.req.param('chapter')) : 0;
  if (!book || c.req.param('name') !== 'kart' || !hasMap(book.id, chapter)) return c.notFound();
  const chapterName = verseRefName(book.id, chapter);
  const path = `/${toUrlSlug(book.short_name)}/${chapter}`;
  return c.html(
    <Layout
      {...layoutProps(c)}
      title={`${t('fig.map')}: ${chapterName} — FLOGVIT.bible`}
      description={t('fig.mapOf', { chapter: chapterName })}
      canonical={absoluteUrl(lhref(path))}
      styles={[FELLES_CSS, FIGURES_CSS]}
      scripts={[FIGURES_JS]}
      noindex
      book={book.id}
      band={<Band book={book.id} title={t('fig.map')} back={{ href: path, label: chapterName }} />}
    >
      <MapFigure book={book} chapter={chapter} large={c.req.query('tekst') === 'stor'} t={t} />
    </Layout>,
  );
});

export default r;
