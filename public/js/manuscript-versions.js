// The versions of a manuscript (#657): a text is kept as it was held, with when and where, and one
// writes on in a copy of it. The apps do the same (Manuscript.swift), and read what is kept here.
//
// `versions` stands with the oldest first. The one that is not locked is the one that is written in.

const draftOf = (dev) => dev.versions?.find((v) => !v.locked);
const byId = (dev, id) => dev.versions?.find((v) => v.id === id);

export const contentOf = (dev) => (draftOf(dev) ?? dev.versions?.at(-1))?.content ?? '';

/** Put `content` in the version that is written in. */
export function setContent(dev, content, now = Date.now()) {
  const draft = draftOf(dev);
  if (draft) draft.content = content;
  else (dev.versions ??= []).push({ id: `v-${now}`, name: '', content, createdAt: now, locked: false, presentations: [] });
}

/** Those that are kept, the newest first, and when: one begins where the one before it was kept. */
export const keptOf = (dev) =>
  (dev.versions ?? []).map((version, i, all) => ({ version, at: all[i + 1]?.createdAt ?? version.createdAt })).filter(({ version }) => version.locked).reverse();

/** Every time it was held, the last first. */
export const heldOf = (dev) =>
  (dev.versions ?? []).flatMap((v) => v.presentations ?? []).sort((a, b) => String(b.date).localeCompare(String(a.date)));

/** The text as it is now is kept under a name, and one writes on in a copy of it. */
export function keep(dev, name, now = Date.now()) {
  const draft = draftOf(dev);
  if (!draft) return;
  Object.assign(draft, { name, locked: true });
  dev.versions.push({ id: `v-${now}`, name: '', content: draft.content, createdAt: now, locked: false, presentations: [] });
  dev.updatedAt = now;
}

/** A new time it was held, or what is changed in one that was there. */
export function putHeld(dev, id, held, now = Date.now()) {
  const version = byId(dev, id);
  if (!version) return;
  const all = (version.presentations ??= []);
  const before = all.findIndex((one) => one.id === held.id);
  if (before < 0) all.push(held);
  else all[before] = { ...all[before], ...held };
  dev.updatedAt = now;
}

export function dropHeld(dev, id, heldId, now = Date.now()) {
  const version = byId(dev, id);
  if (!version?.presentations) return;
  version.presentations = version.presentations.filter((one) => one.id !== heldId);
  dev.updatedAt = now;
}

/** It was held as it is now. Is that not kept, it is now, under `name`. */
export function hold(dev, held, name, now = Date.now()) {
  if (keptOf(dev)[0]?.version.content !== contentOf(dev)) keep(dev, name, now);
  const last = keptOf(dev)[0];
  if (last) putHeld(dev, last.version.id, held, now);
}

/** The text of a version is the one that is written in again. What stood there is kept first, when no version has it. */
export function writeOn(dev, id, name, now = Date.now()) {
  const text = byId(dev, id)?.content;
  const own = contentOf(dev);
  if (text === undefined || text === own) return;
  if (own.trim() && !keptOf(dev).some(({ version }) => version.content === own)) keep(dev, name, now);
  setContent(dev, text, now);
  dev.updatedAt = now;
}

/** «14 March 2027, Bergen, Easter»: when, where and on what occasion. `day` writes the date. */
export const heldLine = (held, day) => [day(held.date), held.location, held.event].filter(Boolean).join(', ');

// ---- a manuscript ----

/** A new one, without a name or a text yet. */
export const newManuscript = (now = Date.now()) => ({
  id: `dev-${now}`, date: new Date(now).toISOString().slice(0, 10), tags: [], type: 'andakt', versions: [], createdAt: now,
});

/** The address a manuscript gets from its title. */
export const slugOf = (dev) => `${slugify(dev.title)}-${dev.createdAt.toString(36)}`;

function slugify(s) {
  return s
    .toLowerCase()
    .replace(/[æ]/g, 'ae')
    .replace(/[ø]/g, 'o')
    .replace(/[å]/g, 'a')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

/** A manuscript of its own, that begins with the text of a version. */
export function copyOf(dev, id, title, now = Date.now()) {
  const text = byId(dev, id)?.content;
  if (text === undefined) return null;
  const own = { ...newManuscript(now), title, tags: [...(dev.tags ?? [])], type: dev.type ?? 'andakt', updatedAt: now };
  own.slug = slugOf(own);
  setContent(own, text, now);
  return own;
}
