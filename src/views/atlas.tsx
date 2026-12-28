// The large map (#422). A map on a page has a button that opens it over the
// page: figures.js fetches /kart, takes the <dialog> out of it and gives it to
// atlas.js, which draws. Without JavaScript the button leads to /kart.
import { raw } from 'hono/html';
import { atlas } from '../lib/chapter-map.ts';
import { bookName, booksData } from '../lib/books-data.ts';
import { currentLocale, lhref, tCtx, type MessageKey } from '../lib/i18n.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { Icon } from './icons.tsx';

export function OpenAtlas() {
  const t = tCtx();
  return (
    <a class="fig-open" href={lhref('/kart')} rel="nofollow" data-open-atlas aria-label={t('atlas.open')} title={t('atlas.open')}>
      <Icon name="expand" size={22} />
    </a>
  );
}

const TEXTS = ['atlas.none', 'atlas.unsure', 'atlas.named', 'atlas.from', 'atlas.pick', 'atlas.far', 'atlas.walk', 'atlas.day', 'atlas.days', 'common.close'] as const satisfies readonly MessageKey[];
const SHOWN = ['here', 'book', 'bible'] as const;
const KINDS = ['t', 'r', 'n', 'w'] as const;

export function Atlas() {
  const t = tCtx();
  const data = {
    ...atlas(currentLocale()),
    books: Object.fromEntries(booksData.map((b) => [b.id, [bookName(b), lhref(`/${toUrlSlug(b.short_name)}/`)]])),
    texts: Object.fromEntries(TEXTS.map((key) => [key, t(key)])),
  };
  return (
    <dialog class="atlas" aria-label={t('fig.map')} data-atlas>
      <div class="atlas-map" tabindex={0} role="application" aria-label={t('fig.map')} data-atlas-map />
      <p class="atlas-from">OpenBible.info · Natural Earth</p>
      <div class="atlas-side">
        <div class="atlas-top">
          <input type="search" class="atlas-search" placeholder={t('atlas.search')} aria-label={t('atlas.search')} autocomplete="off" spellcheck={false} enterkeyhint="search" />
          <button type="button" class="atlas-button" data-atlas-close aria-label={t('common.close')}><Icon name="close" size={22} /></button>
        </div>
        <ul class="atlas-found" data-atlas-found hidden />
        <div class="atlas-chips" role="group" aria-label={t('atlas.shows')}>
          {SHOWN.map((name) => <button type="button" class="fl-chip" data-atlas-shown={name}>{t(`atlas.${name}`)}</button>)}
          <span class="atlas-break" />
          {KINDS.map((name) => <button type="button" class="fl-chip" data-atlas-kind={name} aria-pressed="true">{t(`atlas.${name}`)}</button>)}
        </div>
        <section class="atlas-card" aria-live="polite" data-atlas-card hidden />
      </div>
      <div class="atlas-zoom">
        <button type="button" class="atlas-button" data-atlas-zoom="in" aria-label={t('atlas.in')}><Icon name="plus" size={22} /></button>
        <button type="button" class="atlas-button" data-atlas-zoom="out" aria-label={t('atlas.out')}><Icon name="minus" size={22} /></button>
        <button type="button" class="atlas-button" data-atlas-zoom="home" aria-label={t('atlas.home')}><Icon name="fit" size={22} /></button>
      </div>
      <script type="application/json" data-atlas-data>{raw(JSON.stringify(data).replaceAll('<', '\\u003c'))}</script>
    </dialog>
  );
}
