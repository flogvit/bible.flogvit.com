// Markdown → hono/jsx (SSR), dep-fri — for innhold fra free-bible som er
// forfattet i markdown (bok-/kapittelsammendrag, historisk kontekst).
// Blokker: overskrifter (#–####), lister (-/*), avsnitt. Inline: **fet**,
// *kursiv*; all øvrig tekst går gjennom InlineRefs (klammer-refs + frie
// bibelreferanser). Samme dialekt som klient-rendereren i public/js/user.js.

import { passages } from '../lib/passages.ts';
import type { VerseRef } from '../lib/bible.ts';
import { parseStandardRef, refSegmentsToVerseRefs } from '../lib/standard-ref-parser.ts';
import { lhref, tCtx, type MessageKey } from '../lib/i18n.ts';
import { InlineRefs } from './inline-refs.tsx';
// @ts-expect-error — shared client module without types
import { CONTENT_KINDS, contentRef } from '../../public/js/content-refs.js';

const INLINE_RE = /\*\*([^*]+)\*\*|\*([^*]+)\*/g;

function Inline({ text }: { text: string }) {
  const parts: unknown[] = [];
  let last = 0;
  let m: RegExpExecArray | null;
  INLINE_RE.lastIndex = 0;
  while ((m = INLINE_RE.exec(text))) {
    if (m.index > last) parts.push(<InlineRefs text={text.slice(last, m.index)} />);
    if (m[1]) {
      parts.push(
        <strong>
          <InlineRefs text={m[1]} />
        </strong>,
      );
    } else if (m[2]) {
      parts.push(
        <em>
          <InlineRefs text={m[2]} />
        </em>,
      );
    }
    last = INLINE_RE.lastIndex;
  }
  if (last < text.length) parts.push(<InlineRefs text={text.slice(last)} />);
  return <>{parts}</>;
}

/** Async: a reference alone on its line in a manuscript is the verse itself (#351). */
async function Quote({ line }: { line: string }) {
  const ref = line.slice(5, -1).split('|')[0]!.split('@')[0]!;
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

/** A story, a person and so on alone on its line: a card that says what it is (#582). As ref-text.js makes it. */
function ContentCard({ kind, id, name }: { kind: string; id: string; name: string }) {
  const { path, label } = CONTENT_KINDS[kind] as { path: (id: string) => string; label: MessageKey };
  return (
    <a class="ms-card" href={lhref(path(id))}>
      <span class="ms-card-kind">{tCtx()(label)}</span>
      {name}
    </a>
  );
}

/** `quotes`: a manuscript, where a reference alone on its line is shown as the verse, or as a card. */
export function Markdown({ text, quotes }: { text: string; quotes?: boolean }) {
  const lines = String(text || '').split('\n');
  const blocks: unknown[] = [];
  let list: string[] | null = null;

  const flushList = () => {
    if (list) {
      blocks.push(
        <ul>
          {list.map((item) => (
            <li>
              <Inline text={item} />
            </li>
          ))}
        </ul>,
      );
      list = null;
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trimEnd();
    const h = line.match(/^(#{1,4})\s+(.*)$/);
    if (h) {
      flushList();
      const level = Math.min(6, h[1]!.length + 1);
      const content = <Inline text={h[2]!} />;
      blocks.push(
        level === 2 ? <h2>{content}</h2> : level === 3 ? <h3>{content}</h3> : level === 4 ? <h4>{content}</h4> : <h5>{content}</h5>,
      );
      continue;
    }
    const li = line.match(/^[-*]\s+(.*)$/);
    if (li) {
      (list ??= []).push(li[1]!);
      continue;
    }
    flushList();
    if (line.trim() === '') continue;
    blocks.push(
      quotes && /^\[ref:[^\]]+\]$/.test(line.trim()) ? (
        <Quote line={line.trim()} />
      ) : quotes && contentRef(line) ? (
        <ContentCard {...contentRef(line)} />
      ) : (
        <p>
          <Inline text={line} />
        </p>
      ),
    );
  }
  flushList();
  return <div class="md">{blocks}</div>;
}
