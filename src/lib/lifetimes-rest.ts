// When the rest of the people lived (docs/claude/samtidige.md). Those in
// lifetimes.ts have years written by hand; for the others the years are worked out
// here from what their own page says, in this order:
//
//   1. their family: a child is a generation after a parent we have years for
//   2. the lifespan on their page: «ca. 1000 f.Kr.», «500-tallet f.Kr.»
//   3. nothing: then only the time they belong to, and no years
//
// The family comes first because it follows the same years as the timeline.

import { ABRAHAM, ADAM, FLOOD, LIFETIMES, type EraId, type Lifetime } from './lifetimes.ts';

export interface Told {
  id: string;
  era: string;
  lifespan?: string | null;
  father?: string | null;
  mother?: string | null;
  spouse?: string | null;
  siblings?: string[] | null;
}

/** The periods of the people's pages: the years of each, and the time it is shown under when there is nothing else to go by. */
const PERIODS: Record<string, [from: number, to: number, era: EraId]> = {
  creation: [ADAM, FLOOD, 'adam'],
  patriarchs: [FLOOD, -1640, 'abraham'],
  exodus: [-1700, -1400, 'moses'],
  conquest: [-1450, -1300, 'moses'],
  judges: [-1400, -1040, 'judges'],
  'united-kingdom': [-1080, -925, 'david'],
  'divided-kingdom': [-960, -580, 'elijah'],
  exile: [-640, -480, 'exile'],
  return: [-560, -390, 'exile'],
  intertestamental: [-440, 10, 'between'],
  jesus: [-60, 70, 'jesus'],
  'early-church': [-10, 100, 'jesus'],
};

/** Years from one generation to the next, and how long a life is drawn: before the flood both were longer. */
const step = (year: number) => (year < FLOOD ? 100 : 30);
const length = (year: number) => (year < FLOOD ? 300 : 60);
const lifeFrom = (from: number): [number, number] => {
  const start = Math.round(from) || 1;
  const to = start + length(start);
  return [start, start < FLOOD ? Math.min(to, FLOOD) : to || 1];
};

/** The years in «ca. 1050–1010 f.Kr.», «500-tallet f.Kr.», «1. århundre e.Kr.» and the like. */
export function yearsIn(lifespan: string | null | undefined): [number, number] | null {
  // What stands in brackets is an age or an explanation: «(døde 123 år gammel)».
  const text = (lifespan ?? '').toLowerCase().replace(/\([^)]*\)/g, '');
  if (!/[fe]\.kr/.test(text)) return null;
  const parts = [...text.matchAll(/(\d+)(\. årh|-tall)?/g)].map((m) => ({ n: Number(m[1]), kind: m[2], after: text.slice(m.index) }));
  if (!parts.length) return null;
  const span = parts.map(({ n, kind, after }): [number, number] => {
    const before = /[fe]\.kr/.exec(after)?.[0].startsWith('f') ?? text.includes('f.kr');
    // «600–500-tallet»: the first number is a century too.
    const century = kind === '. årh' ? n * 100 : kind === '-tall' || (/^\d+\s*[–-]\s*\d+-tall/.test(after)) ? n + 100 : 0;
    if (century) return before ? [-(century - 1 || 1), -(century - 100 || 1)] : [century - 99, century];
    return before ? [-n, -n] : [n, n];
  });
  const [from, to] = [Math.min(...span.map(([a]) => a)), Math.max(...span.map(([, b]) => b))];
  if (from !== to) return [from, to];
  // One year is when they are known; «død» is the last one.
  return text.includes('død') ? [from - 40 || 1, to] : [from - 20 || -1, to + 20 || 1];
}

export interface Rest {
  /** With years, `known: 'time'`. */
  lives: Lifetime[];
  /** Only the time they belong to. */
  undated: { id: string; era: EraId }[];
}

export function restOf(people: readonly Told[]): Rest {
  const byHand = new Map(LIFETIMES.map((life) => [life.id, life]));
  const told = new Map(people.map((p) => [p.id, p]));
  const found = new Map<string, [number, number]>();
  const years = (id?: string | null): { born: number } | null => {
    const life = id ? byHand.get(id) : undefined;
    // Of those we only meet for some years we know that they were grown up by then.
    if (life) return { born: life.known === 'seen' && life.from >= ABRAHAM ? life.from - 30 : life.from };
    const own = id ? found.get(id) : undefined;
    return own ? { born: own[0] } : null;
  };
  const fits = (p: Told, [from, to]: [number, number]) => {
    const period = PERIODS[p.era];
    return !period || (from <= period[1] && to >= period[0]);
  };
  const children = new Map<string, string[]>();
  for (const p of people) for (const parent of [p.father, p.mother]) if (parent) children.set(parent, [...(children.get(parent) ?? []), p.id]);

  const byFamily = (p: Told): [number, number] | null => {
    const known = (p.siblings ?? []).find((id) => byHand.has(id));
    if (known) {
      const life = lifeFrom(years(known)!.born);
      return fits(p, life) ? life : null;
    }
    // Of a father and a mother the younger one says most: the sons of Keturah were born after Sarah was dead.
    const [father, mother] = [years(p.father), years(p.mother)];
    const parent = father && mother ? (father.born > mother.born ? father : mother) : father ?? mother;
    const child = (children.get(p.id) ?? []).map(years).find((y) => y !== null);
    const beside = years(p.spouse) ?? (p.siblings ?? []).map(years).find((y) => y !== null);
    const born = parent ? parent.born + step(parent.born) : child ? child.born - step(child.born - 1) : beside ? beside.born : null;
    if (born === null) return null;
    const life = lifeFrom(Math.max(born, ADAM));
    return fits(p, life) ? life : null;
  };

  const waiting = new Set(people.filter((p) => !byHand.has(p.id)).map((p) => p.id));
  const round = (find: (p: Told) => [number, number] | null) => {
    // Everyone in a round goes by those before it, so the order they come in does not matter.
    const now = [...waiting].flatMap((id) => { const life = find(told.get(id)!); return life ? [[id, life] as const] : []; });
    for (const [id, life] of now) { found.set(id, life); waiting.delete(id); }
    return now.length > 0;
  };
  while (round(byFamily));
  round((p) => { const life = yearsIn(p.lifespan); return life && life[1] - life[0] <= 250 && fits(p, life) ? life : null; });
  while (round(byFamily));
  // The years on the page, when they are not those of the period it names.
  // A tribe is there for centuries; that is no life.
  round((p) => { const life = yearsIn(p.lifespan); return life && life[1] - life[0] <= 250 ? life : null; });

  return {
    lives: [...found].map(([id, [from, to]]) => ({ id, from, to, known: 'time' as const })).sort((a, b) => a.from - b.from || (a.id < b.id ? -1 : 1)),
    undated: [...waiting].map((id) => ({ id, era: PERIODS[told.get(id)!.era]?.[2] ?? 'adam' })),
  };
}
