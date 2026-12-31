// What a text can lead to besides verses: `[historie:<id>|<name>]`, `[person:…]` and so on, in
// manuscripts and in the days of a reading plan (#582). Read by the browser (ref-text.js) and
// by the server (views/inline-refs.tsx).

/** Where each kind leads, and what it is called (a key of the dictionary). */
export const CONTENT_KINDS = {
  historie: { path: (id) => `/historier/${id}`, label: 's.story' },
  tema: { path: (id) => `/temaer/${id}`, label: 's.theme' },
  person: { path: (id) => `/personer/${id}`, label: 's.person' },
  profeti: { path: (id) => `/profetier#profeti-${id}`, label: 'ins.prophecy' },
  parallell: { path: (id) => `/paralleller/${id}`, label: 'ins.parallel' },
  tall: { path: (id) => `/tall/${id}`, label: 'ins.number' },
  dag: { path: (id) => `/dager/${id}`, label: 'nav.days' },
  manuskript: { path: (id) => `/manuskripter/${id}`, label: 'ins.manuscript' },
};

const CODE = new RegExp(`^\\[(${Object.keys(CONTENT_KINDS).join('|')}):([^\\]|]+)(?:\\|([^\\]]+))?\\]$`);

/** A line that is nothing but one such reference → `{ kind, id, name }`, or null. */
export function contentRef(line) {
  const m = CODE.exec(line.trim());
  return m && { kind: m[1], id: m[2].trim(), name: (m[3] ?? m[2]).trim() };
}

/** What stands between brackets cannot hold what ends them. */
export const contentTag = ({ kind, id, title }) => `[${kind}:${id}|${title.replace(/[[\]|]/g, ' ').replace(/\s+/g, ' ').trim()}]`;
