// The stops that unfold into a story (docs/claude/vandring.md): each file in
// public/js/tales/ is one, with the name of its stop. What happens, and when, is in
// the file: the browser plays it, and the server reads which verses it is told with.
//
// There is no list to add a story to, so that two can be made at the same time.

import { readdirSync } from 'node:fs';
import { join } from 'node:path';

export interface Tale {
  /** Each beat has a verse, written like the stops' own. Between the testaments there is none to have. */
  beats: { verse?: string; lasts: number }[];
  /** Who is in it. `is` says what they are made from; without it the drawing is the story's own. */
  cast: Record<string, { is?: string | Record<string, string>; like?: string; pose?: string; on?: string }>;
}

const FOLDER = join(import.meta.dir, '../../public/js/tales');
export const TALES: Record<string, Tale> = {};
for (const file of readdirSync(FOLDER).filter((name) => name.endsWith('.js')).sort()) {
  try {
    TALES[file.slice(0, -3)] = await import(join(FOLDER, file));
  } catch (err) {
    // The stop is what it was without its story. test/walk-tales.test.ts goes red.
    console.error(`public/js/tales/${file} cannot be read:`, err);
  }
}
