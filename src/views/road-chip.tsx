// The way in to the road the book came (docs/claude/book-road.md): from a chapter or a story that a stop there is about, and
// from the editions, to the beginning of it.
import { BOOK_ROAD_PATH } from '../lib/book-road-path.ts';
import { lhref, tCtx } from '../lib/i18n.ts';
import type { Stop } from '../lib/walk.ts';
import { Icon } from './icons.tsx';

export function RoadChip({ stop }: { stop?: Stop }) {
  return (
    <a class="fl-chip" href={lhref(`${BOOK_ROAD_PATH}${stop ? `#${stop.id}` : ''}`)} data-door>
      <Icon name="scroll" size={19} />
      {tCtx()('road.title')}
    </a>
  );
}
