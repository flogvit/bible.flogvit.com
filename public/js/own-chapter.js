// A chapter of the reader's own translation, at our verse numbers (#424).
//
// The text is stored as it was uploaded, in the numbering the reader said it
// has (`mappingId`), and is moved when it is read: the apps read the same stored
// text, and a translation uploaded before this is right without a new upload.
// `places` from the server says where a verse stands with us, for every verse
// that is not at its own address. Same rule as the import of our own editions
// (`toOsnbNumbering`).

import { getChapter } from './offline-db.js';

const places = new Map();

/** Our own numbering has no places; without the network, the service worker has the last answer. */
async function placesOf(mappingId) {
  if (!mappingId || mappingId === 'osnb') return {};
  if (!places.has(mappingId)) {
    const res = await fetch(`/api/mappings/kvn/${encodeURIComponent(mappingId)}`);
    // An id we no longer have: the text is shown as it is numbered.
    if (res.status !== 404 && !res.ok) throw new Error(`HTTP ${res.status}`);
    places.set(mappingId, res.ok ? (await res.json()).places : {});
  }
  return places.get(mappingId);
}

/**
 * `bible` is a row from `getUserBibles()`. Undefined when the translation has
 * nothing in the chapter; otherwise `{ bible, verses: [{ verse, text }] }`.
 */
export async function ownChapter(bookId, chapter, bible) {
  const moved = await placesOf(bible.mappingId);
  const here = `${bookId}-${chapter}-`;
  // Where the chapter's text may stand in the translation: the same chapter, and
  // every chapter with a verse that is moved into it (Malachi 4 into our 3).
  const from = new Set([chapter]);
  for (const [own, { at }] of Object.entries(moved)) {
    if (at.some((to) => to.startsWith(here))) from.add(Number(own.split('-')[1]));
  }
  const verses = new Map();
  for (const source of [...from].sort((a, b) => a - b)) {
    for (const v of (await getChapter(bookId, source, bible.id))?.verses || []) {
      const own = `${bookId}-${source}-${v.verse}`;
      const { at, joined } = moved[own] || { at: [own] };
      if (!at.some((to) => to.startsWith(here))) continue;
      let texts = [v.text];
      if (at.length > 1) {
        // Only here: older browsers cannot read the file, and most texts never need it.
        const { divideVerse } = await import('./verse-part.js');
        texts = divideVerse(v.text, at.length, Math.max(0, at.indexOf(own)), joined);
      }
      at.forEach((to, i) => {
        if (!to.startsWith(here)) return;
        const n = Number(to.slice(here.length));
        verses.set(n, [verses.get(n), texts[i]].filter(Boolean).join(' '));
      });
    }
  }
  if (verses.size === 0) return undefined;
  return { bible: bible.id, verses: [...verses].sort(([a], [b]) => a - b).map(([verse, text]) => ({ verse, text })) };
}
