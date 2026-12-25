// What the reader changed on a copy older than the server's, put on top of what
// the server has. Pure, no DOM and no storage. Used by both sides: sync.js for a
// change made while a call was under way (#155), and src/routes/sync.ts for one
// made before the call, on a new device or one that was offline (#370).
//
// Neither side may win whole. Writing the server's version as it is loses the
// change; keeping the local copy as it is loses what other devices have saved,
// since topics and settings are one blob each. The difference between the copy
// the reader started from and the copy now is exactly what the reader did, so
// that is what is replayed.

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** As text, with sorted keys: MySQL's JSON column gives them back in another order. */
const canonical = (value) =>
  JSON.stringify(value, (_, v) => (isObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

export const same = (a, b) => canonical(a) === canonical(b);

/** `idOf` says which list items are the same item; without an id, the content is the identity. */
export function replayChange(before, now, server, idOf = (item) => item?.id ?? canonical(item)) {
  if (same(before, now)) return server;
  // A server that has nothing is an empty one: what was there before the change
  // has been deleted elsewhere, and does not come back with it.
  const empty = server === null || server === undefined;
  if (Array.isArray(now) && (empty || Array.isArray(server))) {
    const byId = (list) => new Map(list.map((item) => [idOf(item), item]));
    const was = byId(Array.isArray(before) ? before : []);
    const is = byId(now);
    const result = byId(server ?? []);
    for (const id of was.keys()) if (!is.has(id)) result.delete(id);
    for (const [id, item] of is) if (!same(was.get(id), item)) result.set(id, item);
    return [...result.values()];
  }
  if (isObject(now) && (empty || isObject(server))) {
    const was = isObject(before) ? before : {};
    const result = { ...server };
    for (const key of Object.keys(was)) if (!(key in now)) delete result[key];
    for (const key of Object.keys(now)) {
      if (!same(was[key], now[key])) result[key] = replayChange(was[key], now[key], server?.[key]);
    }
    return result;
  }
  return now;
}

/** Fields that belong together: book from one device and verse from another is a place nobody has read. */
const WHOLE = new Set(['readingPosition']);

/** The same for a value that is one row on the server: topics, settings, reading position … */
export function replaySingleton(type, before, now, server) {
  return WHOLE.has(type) && !same(before, now) ? now : replayChange(before, now, server);
}
