// The figures of a chapter (#409): a button for each, which opens it where it
// stands. The buttons are links to a page of its own (routes/pages/figures.tsx),
// and figures.js fetches that page and takes the figure out of it. The row is on
// the page twice: under «Who is here», and first in the study panel, which is
// there on a wide screen. CSS shows one of them.
import { lhref, tCtx } from '../lib/i18n.ts';
import { hasMap } from '../lib/chapter-map.ts';
import type { BookInfo } from '../lib/books-data.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { Icon, type IconName } from './icons.tsx';

export const FIGURES_CSS = 'figures.css';
export const FIGURES_JS = 'figures.js';

export interface FigureLink { name: string; icon: IconName; title: string }

export function figuresOf(book: number, chapter: number): FigureLink[] {
  const t = tCtx();
  return hasMap(book, chapter) ? [{ name: 'kart', icon: 'map', title: t('fig.map') }] : [];
}

export function FigureButtons({ book, chapter, place }: { book: BookInfo; chapter: number; place: 'text' | 'panel' }) {
  const figures = figuresOf(book.id, chapter);
  if (figures.length === 0) return null;
  return (
    <div class={`figs figs-${place}`} data-figures>
      <div class="figs-row">
        {figures.map((f) => (
          <a class="fl-chip" href={lhref(`/figur/${f.name}/${toUrlSlug(book.short_name)}/${chapter}`)} rel="nofollow">
            <Icon name={f.icon} size={19} />
            {f.title}
          </a>
        ))}
      </div>
    </div>
  );
}
