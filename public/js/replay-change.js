// What the reader changed while a sync was under way, put on top of the
// server's answer (#155). Pure, no DOM and no storage: sync.js owns those.
//
// Neither side may win whole. The answer describes the server before the
// change, so writing it as it is loses the change; keeping the local copy as it
// is loses what other devices have saved, since topics and settings are one
// blob each. The difference between the local copy when the call was sent and
// now is exactly what the reader did, so that is what is replayed.

const isObject = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);

/** As text, with sorted keys: MySQL's JSON column gives them back in another order. */
const canonical = (value) =>
  JSON.stringify(value, (_, v) => (isObject(v) ? Object.fromEntries(Object.entries(v).sort(([a], [b]) => (a < b ? -1 : 1))) : v));

export const same = (a, b) => canonical(a) === canonical(b);

/** `idOf` says which list items are the same item; without an id, the content is the identity. */
export function replayChange(before, now, server, idOf = (item) => item?.id ?? canonical(item)) {
  if (same(before, now)) return server;
  if (Array.isArray(now) && Array.isArray(server)) {
    const byId = (list) => new Map(list.map((item) => [idOf(item), item]));
    const was = byId(Array.isArray(before) ? before : []);
    const is = byId(now);
    const result = byId(server);
    for (const id of was.keys()) if (!is.has(id)) result.delete(id);
    for (const [id, item] of is) if (!same(was.get(id), item)) result.set(id, item);
    return [...result.values()];
  }
  if (isObject(now) && isObject(server)) {
    const was = isObject(before) ? before : {};
    const result = { ...server };
    for (const key of Object.keys(was)) if (!(key in now)) delete result[key];
    for (const key of Object.keys(now)) {
      if (!same(was[key], now[key])) result[key] = replayChange(was[key], now[key], server[key]);
    }
    return result;
  }
  return now;
}
