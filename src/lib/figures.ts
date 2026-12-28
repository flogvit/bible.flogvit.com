// Which chapter has which figure (#409): the map, and ten that explain one text.
// The drawings are in src/views/chapter-figures.tsx.
import { hasMap } from './chapter-map.ts';
import type { MessageKey } from './i18n.ts';
import type { IconName } from '../views/icons.tsx';

export const FIGURE_NAMES = ['kart', 'goliat', 'gideon', 'levetid', 'leiren', 'kongene', 'slekten', 'gjelden', 'langfredag', 'reisene', 'byen'] as const;
export type FigureName = (typeof FIGURE_NAMES)[number];

interface Figure { icon: IconName; title: MessageKey; in: (book: number, chapter: number) => boolean }
const only = (book: number, chapter: number) => (b: number, c: number) => b === book && c === chapter;

export const FIGURES: Record<FigureName, Figure> = {
  kart: { icon: 'map', title: 'fig.map', in: hasMap },
  goliat: { icon: 'height', title: 'fig.goliat', in: only(9, 17) },
  gideon: { icon: 'dots', title: 'fig.gideon', in: only(7, 7) },
  levetid: { icon: 'bars', title: 'fig.levetid', in: only(1, 5) },
  leiren: { icon: 'tent', title: 'fig.leiren', in: only(4, 2) },
  // From the day the kingdom is divided until Jerusalem falls.
  kongene: { icon: 'crown', title: 'fig.kongene', in: (b, c) => (b === 11 && c >= 12) || b === 12 },
  slekten: { icon: 'family', title: 'fig.slekten', in: only(40, 1) },
  gjelden: { icon: 'coins', title: 'fig.gjelden', in: only(40, 18) },
  langfredag: { icon: 'clock', title: 'fig.langfredag', in: only(41, 15) },
  reisene: { icon: 'route', title: 'fig.reisene', in: (b, c) => b === 44 && c >= 13 },
  byen: { icon: 'city', title: 'fig.byen', in: only(66, 21) },
};

export const isFigure = (name: string): name is FigureName => Object.hasOwn(FIGURES, name);
export const figuresIn = (book: number, chapter: number): FigureName[] => FIGURE_NAMES.filter((name) => FIGURES[name].in(book, chapter));
