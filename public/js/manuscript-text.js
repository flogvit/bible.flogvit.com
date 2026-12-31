// The text of a manuscript in its parts: headings, lists, quotations, pictures, references and
// ordinary lines (#581). Read by the browser (ref-text.js) and by the server (views/markdown.tsx),
// and the same as RichText and Writing in the apps.

import { contentRef } from './content-refs.js';

const HEADING = /^(#{1,6})\s*([^#\s].*)$/;
const BULLET = /^[-*]\s+(.*)$/;
const NUMBERED = /^(\d{1,9})[.)] (.+)$/;
// A picture is fetched by everyone who reads the text, so only by a safe way.
// (`localhost` is the site on one's own machine, with one's own pictures.)
const PICTURE = /^!\[([^\]]*)\]\(((?:https:\/\/|http:\/\/(?:localhost|127\.0\.0\.1)[:/])[^)\s]+)\)$/;
const PASSAGE = /^\[ref:([^\]]+)\]$/;

/**
 * Each part has `line`, the line of the text it begins on, and one of these shapes:
 * `{ kind: 'heading', level, text }`, `{ kind: 'list', start, items }` (`start` is null without
 * numbers), `{ kind: 'quote', lines }`, `{ kind: 'picture', url, text }`,
 * `{ kind: 'passage', inside }`, `{ kind: 'content', content }`, `{ kind: 'text', text }`.
 *
 * `ours`: a text from the content, which has headings, bullets and lines only. «3. Mosebok 19» begins a sentence there.
 */
export function textParts(text, ours = false) {
  const parts = [];
  /** What goes on with the line before: a list of the same sort, or a quotation. */
  let going = null;
  String(text || '').split('\n').forEach((raw, line) => {
    const own = raw.trim();
    const before = going;
    going = null;
    if (!own) return;
    const item = BULLET.exec(own);
    const number = !ours && NUMBERED.exec(own);
    if (item || number) {
      const start = number ? Number(number[1]) : null;
      const words = number ? number[2] : item[1];
      if (before?.kind === 'list' && (before.start === null) === (start === null)) before.items.push(words);
      else parts.push((going = { kind: 'list', line, start, items: [words] }));
      going ??= before;
      return;
    }
    if (!ours && own.startsWith('>')) {
      const said = own.slice(1).trim();
      if (before?.kind === 'quote') before.lines.push(said);
      else parts.push((going = { kind: 'quote', line, lines: [said] }));
      going ??= before;
      return;
    }
    const heading = HEADING.exec(own);
    const [picture, passage, content] = ours ? [] : [PICTURE.exec(own), PASSAGE.exec(own), contentRef(own)];
    parts.push({
      line,
      ...(heading ? { kind: 'heading', level: heading[1].length, text: heading[2] }
        : picture ? { kind: 'picture', url: picture[2], text: picture[1].trim() }
        : passage ? { kind: 'passage', inside: passage[1] }
        : content ? { kind: 'content', content }
        : { kind: 'text', text: own }),
    });
  });
  return parts;
}

// `**bold**`, `*italic*`, both, and `[words](https://…)`. The signs stay at the words: «2 * 3 * 4» is not italic.
const INLINE = /\*\*\*([^\s*](?:[^*]*[^\s*])?)\*\*\*|\*\*([^\s*](?:[^*]*[^\s*])?)\*\*|\*([^\s*](?:[^*]*[^\s*])?)\*|\[([^[\]\n]+)\]\((https?:\/\/[^)\s]+)\)/g;

/** The pieces of a line: `{ kind: 'plain' | 'both' | 'bold' | 'italic' | 'link', text, url }`. References are still in the text. */
export function linePieces(text) {
  const pieces = [];
  let last = 0;
  for (const m of text.matchAll(INLINE)) {
    if (m.index > last) pieces.push({ kind: 'plain', text: text.slice(last, m.index) });
    const kind = m[1] ? 'both' : m[2] ? 'bold' : m[3] ? 'italic' : 'link';
    pieces.push({ kind, text: m[1] ?? m[2] ?? m[3] ?? m[4], ...(m[5] && { url: m[5] }) });
    last = m.index + m[0].length;
  }
  if (last < text.length) pieces.push({ kind: 'plain', text: text.slice(last) });
  return pieces;
}
