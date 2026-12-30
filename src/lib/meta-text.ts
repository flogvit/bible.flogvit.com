// What a page calls itself in a search result and in a shared link: its title and its
// description, made from our own texts (#502).
import { withoutRefCodes } from '../views/inline-refs.tsx';

/** `text` cut between two words, with «…» where something is left out. */
export function cutText(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return `${cut.slice(0, cut.lastIndexOf(' ')).replace(/[\s,;:–—-]+$/, '')}…`;
}

/** The start of a text for `<meta name="description">`: no codes, no markdown, whole words. */
export function metaText(text: string, max = 155): string {
  const plain = withoutRefCodes(text)
    .replace(/\{\{[^}]+\}\}/g, '')
    .replace(/\*\*/g, '')
    .replace(/\s+/g, ' ')
    .trim();
  return cutText(plain, max);
}

/** «Psalm 23: The Lord is my shepherd», and as many of the chapter's stories as there is room for. */
export function chapterHeadline(name: string, stories: readonly string[], theme: string | null, max = 75): string {
  // A story can carry its place in its own name: «Herren er min hyrde – Salme 23», «Profetens klage i Mika 7».
  const titles = [...new Set(stories.map((title) => title.replace(/\s+[–—-]\s+[^–—]*\d+$/, '').replace(new RegExp(` \\p{L}+ ${name.replace(/\./g, '\\.')}$`, 'u'), '')))];
  if (titles.length === 0) return theme ? `${name}: ${cutText(theme.replace(/\.$/, ''), 100)}` : name;
  return titles.slice(1).reduce((line, title) => (line.length + title.length + 2 <= max ? `${line}, ${title}` : line), `${name}: ${titles[0]}`);
}
