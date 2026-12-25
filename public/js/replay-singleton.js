// replayChange() for a value that is one row on the server: topics, settings,
// reading position … Used by sync.js and src/routes/sync.ts.
//
// A file of its own, not an export added to replay-change.js: the service worker
// answers an import with the copy from the last visit, and a new sync.js that
// asks that copy for an export it does not have never starts (#370).

import { replayChange, same } from './replay-change.js';

/** Fields that belong together: book from one device and verse from another is a place nobody has read. */
const WHOLE = new Set(['readingPosition']);

export function replaySingleton(type, before, now, server) {
  return WHOLE.has(type) && !same(before, now) ? now : replayChange(before, now, server);
}
