// The figures of a chapter (#409): a button for each, which opens it where it
// stands. The buttons are links to a page of its own (routes/pages/figures.tsx),
// and figures.js fetches that page and takes the figure out of it. The row is on
// the page twice: under «Who is here», and first in the study panel, which is
// there on a wide screen. CSS shows one of them. The way into a place the chapter
// tells of (docs/claude/go-inside.md) is a link in the same row.
import { lhref, tCtx } from '../lib/i18n.ts';
import { FIGURES, figuresIn } from '../lib/figures.ts';
import { doorFrom } from '../lib/inside.ts';
import type { BookInfo } from '../lib/books-data.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { Icon } from './icons.tsx';
import { InsideChip } from './inside.tsx';

export const FIGURES_CSS = 'figures.css';
export const FIGURES_JS = 'figures.js';

export function FigureButtons({ book, chapter, place }: { book: BookInfo; chapter: number; place: 'text' | 'panel' }) {
  const t = tCtx();
  const figures = figuresIn(book.id, chapter);
  const door = doorFrom([{ bookId: book.id, startChapter: chapter }]);
  if (figures.length === 0 && !door) return null;
  return (
    <div class={`figs figs-${place}`} data-figures>
      <div class="figs-row">
        {door && <InsideChip door={door} />}
        {figures.map((name) => (
          <a class="fl-chip" href={lhref(`/figur/${name}/${toUrlSlug(book.short_name)}/${chapter}`)} rel="nofollow">
            <Icon name={FIGURES[name].icon} size={19} />
            {t(FIGURES[name].title)}
          </a>
        ))}
      </div>
    </div>
  );
}
