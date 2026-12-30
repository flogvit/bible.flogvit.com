// The stops that unfold into a story (docs/claude/vandring.md). What happens, and
// when, is public/js/tales/<stop>.js: the browser plays it, and the server reads
// which verses it is told with.

// @ts-expect-error — shared client module without types
import * as davidGoliath from '../../public/js/tales/david-goliath.js';

/** Each beat of a story has a verse, written like the stops' own. */
export const TALES: Record<string, { beats: { verse: string; lasts: number }[] }> = {
  'david-goliath': davidGoliath,
};
