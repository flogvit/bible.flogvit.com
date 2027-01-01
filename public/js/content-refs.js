// What a text can lead to besides verses: `[historie:<id>|<name>]`, `[person:…]` and so on, in
// manuscripts and in the days of a reading plan (#582). Read by the browser (ref-text.js) and
// by the server (views/inline-refs.tsx).

const chapterOf = (slug, book, chapter) => (slug(book) ? `/${slug(book)}/${chapter}` : null);

/**
 * Where each kind leads (null: there is no such place), what one is called and what all of them are called (keys of the dictionary).
 * `slug` gives the name of a book in an address from its number.
 */
export const CONTENT_KINDS = {
  person: { path: (id) => `/personer/${id}`, label: 's.person', all: 'nav.persons' },
  historie: { path: (id) => `/historier/${id}`, label: 's.story', all: 'nav.stories' },
  tema: { path: (id) => `/temaer/${id}`, label: 's.theme', all: 'nav.themes' },
  ord: { path: (id) => `/viktige-ord/${id}`, label: 'ins.word', all: 'ins.words' },
  kart: { path: mapPath, label: 'fig.map', all: 'fig.map' },
  tid: { path: (id) => `/tidslinje/${id.replace('/', '#')}`, label: 'nav.timeline', all: 'nav.timeline' },
  vandring: { path: (id) => `/tidslinje/vandring#${id}`, label: 'walk.title', all: 'walk.title' },
  dag: { path: (id) => (/^\d{4}-\d\d-\d\d$/.test(id) ? `/lesetekster/${id}` : `/dager/${id}`), label: 'nav.days', all: 'nav.days' },
  profeti: { path: (id) => `/profetier#profeti-${id}`, label: 'ins.prophecy', all: 'nav.prophecies' },
  parallell: { path: (id) => `/paralleller/${id}`, label: 'ins.parallel', all: 'menu.parallels' },
  tall: { path: (id) => `/tall/${id}`, label: 'ins.number', all: 'nav.numbers' },
  plan: { path: (id) => `/leseplan/${id}`, label: 'nav.readingPlan', all: 'home.readingPlans' },
  bok: { path: (id, slug) => chapterOf(slug, Number(id), 1), label: 'ins.book', all: 'ins.books' },
  manuskript: { path: (id) => `/manuskripter/${id}`, label: 'ins.manuscript', all: 'nav.manuscripts' },
};

/** `all`, `all/<place>`, `city`, `journey.<n>`, or the map of a chapter: `44.13`. */
function mapPath(id, slug) {
  const [key, place] = id.split('/');
  if (key === 'city') return `/figur/byen${chapterOf(slug, 66, 21)}`;
  if (key.startsWith('journey')) return `/figur/reisene${chapterOf(slug, 44, 13)}`;
  const [book, chapter] = key.split('.').map(Number);
  if (!book || !chapter) return `/kart${place ? `#${place}` : ''}`;
  const at = chapterOf(slug, book, chapter);
  return at && `/figur/kart${at}`;
}

const KINDS = Object.keys(CONTENT_KINDS).join('|');
// The name of a manuscript in what was written first.
const CODE = new RegExp(`^\\[(${KINDS}|andakt):([^\\]|]+)(?:\\|([^\\]]+))?\\]$`);

/** A line that is nothing but one such reference → `{ kind, id, name }`, or null. */
export function contentRef(line) {
  const m = CODE.exec(line.trim());
  return m && { kind: m[1] === 'andakt' ? 'manuskript' : m[1], id: m[2].trim(), name: (m[3] ?? m[2]).trim() };
}

/** What stands between brackets cannot hold what ends them. */
export const contentTag = ({ kind, id, title }) => `[${kind}:${id}|${title.replace(/[[\]|]/g, ' ').replace(/\s+/g, ' ').trim()}]`;
