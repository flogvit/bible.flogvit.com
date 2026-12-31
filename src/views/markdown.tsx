// Markdown → hono/jsx (SSR), without a dependency: the content from free-bible that is written in it
// (summaries, historical context), and what readers write (manuscripts, the text of a day in a plan).
// The parts come from public/js/manuscript-text.js, which the browser reads too; all other text goes
// through InlineRefs (references in brackets, and those written out in the sentence).

import { passages } from '../lib/passages.ts';
import type { VerseRef } from '../lib/bible.ts';
import { parseStandardRef, refSegmentsToVerseRefs } from '../lib/standard-ref-parser.ts';
import { lhref, tCtx, type MessageKey } from '../lib/i18n.ts';
import { contentPath, InlineRefs } from './inline-refs.tsx';
// @ts-expect-error — shared client module without types
import { CONTENT_KINDS } from '../../public/js/content-refs.js';
// @ts-expect-error — shared client module without types
import { linePieces, textParts } from '../../public/js/manuscript-text.js';

interface Piece { kind: 'plain' | 'both' | 'bold' | 'italic' | 'link'; text: string }

/** What others have written leads nowhere else: of a link to the web only the words are shown. */
function Inline({ text }: { text: string }) {
  return (
    <>
      {(linePieces(text) as Piece[]).map(({ kind, text: words }) => {
        const inside = <InlineRefs text={words} />;
        if (kind === 'both') return <strong><em>{inside}</em></strong>;
        if (kind === 'bold') return <strong>{inside}</strong>;
        return kind === 'italic' ? <em>{inside}</em> : inside;
      })}
    </>
  );
}

/** Async: a reference alone on its line in a manuscript is the verse itself (#351). */
async function Quote({ inside }: { inside: string }) {
  const ref = inside.split('|')[0]!.split('@')[0]!;
  const line = `[ref:${inside}]`;
  // Without a verse it is a whole chapter: that stays a reference.
  const found = /\d[,:]\d/.test(ref) ? await passages(refSegmentsToVerseRefs(parseStandardRef(ref)) as VerseRef[]) : [];
  if (found.length === 0) return <p><Inline text={line} /></p>;
  return (
    <blockquote class="ms-quote">
      <p class="mv-text">{found.flatMap((p) => p.verses.map((v) => v.text)).join(' ')}</p>
      <Inline text={line} />
    </blockquote>
  );
}

interface Content { kind: string; id: string; name: string }

/** A story, a person and so on alone on its line: a card that says what it is (#582). As ref-text.js makes it. */
function ContentCard({ kind, id, name }: Content) {
  const path = contentPath(kind, id);
  return (
    <a class="ms-card" href={path ? lhref(path) : undefined}>
      <span class="ms-card-kind">{tCtx()((CONTENT_KINDS[kind] as { label: MessageKey }).label)}</span>
      {name}
    </a>
  );
}

type Part =
  | { kind: 'heading'; level: number; text: string }
  | { kind: 'list'; start: number | null; items: string[] }
  | { kind: 'quote'; lines: string[] }
  | { kind: 'picture'; url: string; text: string }
  | { kind: 'passage'; inside: string }
  | { kind: 'content'; content: Content }
  | { kind: 'text'; text: string };

function PartOf({ part }: { part: Part }) {
  switch (part.kind) {
    case 'heading': {
      const Tag = `h${Math.min(6, part.level + 1)}` as 'h2';
      return <Tag><Inline text={part.text} /></Tag>;
    }
    case 'list': {
      const items = part.items.map((item) => <li><Inline text={item} /></li>);
      return part.start === null ? <ul>{items}</ul> : <ol start={part.start > 1 ? part.start : undefined}>{items}</ol>;
    }
    case 'quote':
      return <blockquote class="ms-said">{part.lines.map((line) => <p><Inline text={line} /></p>)}</blockquote>;
    case 'picture':
      return (
        <figure class="ms-picture">
          <img src={part.url} alt={part.text} loading="lazy" referrerpolicy="no-referrer" />
          {part.text && <figcaption>{part.text}</figcaption>}
        </figure>
      );
    case 'passage':
      return <Quote inside={part.inside} />;
    case 'content':
      return <ContentCard {...part.content} />;
    default:
      return <p><Inline text={part.text} /></p>;
  }
}

/** `quotes`: what a reader has written, where a reference alone on its line is shown as the verse, or as a card. */
export function Markdown({ text, quotes }: { text: string; quotes?: boolean }) {
  return <div class="md">{(textParts(text, !quotes) as Part[]).map((part) => <PartOf part={part} />)}</div>;
}
