// The figures of a chapter (#409): a button for each, which opens it where it
// stands. The buttons are links to a page of its own (routes/pages/figures.tsx),
// and figures.js fetches that page and takes the figure out of it. The row is on
// the page twice: under «Who is here», and first in the study panel, which is
// there on a wide screen. CSS shows one of them. The way into a place the chapter
// tells of (docs/claude/go-inside.md), to Jerusalem as it was then (docs/claude/jerusalem.md), and to where the book was
// on its way here (docs/claude/book-road.md), are links in the same row.
import { roadStopFrom } from '../lib/book-road.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import { FIGURES, figuresIn } from '../lib/figures.ts';
import { doorFrom } from '../lib/inside.ts';
import { jerusalemFrom } from '../lib/jerusalem.ts';
import type { BookInfo } from '../lib/books-data.ts';
import { toUrlSlug } from '../lib/url-utils.ts';
import { Icon } from './icons.tsx';
import { InsideChip } from './inside.tsx';
import { JerusalemChip } from './jerusalem.tsx';
import { RoadChip } from './road-chip.tsx';

export const FIGURES_CSS = 'figures.css';
export const FIGURES_JS = 'figures.js';

export function FigureButtons({ book, chapter, place }: { book: BookInfo; chapter: number; place: 'text' | 'panel' }) {
  const t = tCtx();
  const figures = figuresIn(book.id, chapter);
  const passage = [{ bookId: book.id, startChapter: chapter }];
  const door = doorFrom(passage);
  const time = jerusalemFrom(passage);
  const stop = roadStopFrom(passage);
  if (figures.length === 0 && !door && !time && !stop) return null;
  return (
    <div class={`figs figs-${place}`} data-figures>
      <div class="figs-row">
        {door && <InsideChip door={door} />}
        {time && <JerusalemChip time={time} />}
        {stop && <RoadChip stop={stop} />}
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
