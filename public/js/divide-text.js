// A whole book that is pasted in, divided into its chapters (#688). Pure functions, tested alone.
//
// What marks a chapter is a heading («# The good shepherd») or, in a text that has none, a
// line such as «Chapter 3» or «Kapittel 3: Nåden».

const HEADING = /^(#{1,6})\s*([^#\s].*)$/;
/** What a chapter is called in the languages of the site, and the parts of a series. */
const WORDS = 'kapittel|kapitel|kap\\.?|chapter|chapitre|capítulo|capitulo|luku|del|part|teil|partie|parte|osa|preken|preike|predikan|sermon|predigt|prédication|sermón|saarna|dag|day|tag|jour|día|päivä|bibeltime|bibeltimen|bible study';
const LINE = new RegExp(`^(?:(?:${WORDS})\\s+(?:\\d{1,3}|[ivxlc]{1,7})|\\d{1,3}\\.?\\s*(?:${WORDS}))(?:\\s*[.:–—-]\\s*\\S.{0,90}|\\s+\\S.{0,60})?$`, 'i');

const headingOf = (line) => {
  const found = HEADING.exec(line.trim());
  return found && { level: found[1].length, title: found[2].replace(/\s+#+$/, '').replace(/\*+/g, '').trim() };
};
/** «Chapter 3», and not a sentence that begins with it. */
const isNamed = (line) => LINE.test(line.trim()) && !/[.!?;,]$/.test(line.trim().replace(/^\S+\s+\S+$/, ''));

/** The ways the text can be divided, `{ by, n }`, the best first. `by`: a level of headings, or `'lines'`. */
export function waysToDivide(text) {
  const levels = new Map();
  let named = 0;
  for (const line of text.split('\n')) {
    const heading = headingOf(line);
    if (heading) levels.set(heading.level, (levels.get(heading.level) ?? 0) + 1);
    else if (isNamed(line)) named++;
  }
  const ways = [...levels].sort(([a], [b]) => a - b).map(([by, n]) => ({ by, n }));
  if (named > 1) ways.push({ by: 'lines', n: named });
  // One heading at the top is the name of the book.
  return [...ways.filter(({ n }) => n > 1), ...ways.filter(({ n }) => n === 1)];
}

/**
 * `{ title, parts: [{ title, content }] }`. `title` is the name of the whole, when a single heading stands over
 * the chapters. What stands before the first chapter is a part without a title.
 */
export function divideText(text, by) {
  const opens = (line) => {
    if (by === 'lines') return isNamed(line) && { title: line.trim() };
    const heading = headingOf(line);
    return heading && heading.level <= by && heading;
  };
  const parts = [{ title: '', lines: [] }];
  let whole = '';
  const isWhole = typeof by === 'number' && by > 1 && topHeading(text, by);
  for (const line of text.split('\n')) {
    const opened = opens(line);
    if (opened && isWhole && opened.level === isWhole.level) whole ||= opened.title;
    else if (opened) parts.push({ title: opened.title, lines: [], level: opened.level });
    else parts.at(-1).lines.push(line);
  }
  const all = parts.map(({ title, lines, level }) => ({ title, level, content: lines.join('\n').trim() }));
  const kept = [];
  let over = null;
  for (const part of all) {
    const isEmpty = !part.content;
    if (isEmpty && !part.title) continue;
    if (isEmpty && by === 'lines') continue; // The list of contents.
    // «Part I» with nothing of its own is over the chapters that come after it.
    if (isEmpty && part.level < by) {
      over = part.title;
      continue;
    }
    kept.push({ title: over ? `${over}: ${part.title}` : part.title, content: part.content });
    over = null;
  }
  return { title: whole, parts: kept };
}

/** The heading that is alone above the level the chapters have. */
function topHeading(text, by) {
  const above = text.split('\n').map(headingOf).filter((h) => h && h.level < by);
  return above.length === 1 ? above[0] : null;
}

/** The second is put at the end of the first, under its own name. */
export const joinParts = (first, second) => ({
  title: first.title || second.title,
  content: [first.content, first.title && second.title && `# ${second.title}`, second.content].filter(Boolean).join('\n\n'),
});

/** The places a part can be divided: the lines it has after the first, `{ at, text, heading }`. */
export const linesToDivide = ({ content }) =>
  content.split('\n').map((line, at) => ({ at, text: headingOf(line)?.title ?? line.trim(), heading: Boolean(headingOf(line)) })).filter(({ text }, i) => i > 0 && text);

/** The part in two, where the second begins at the line `at`. A heading there is its name. */
export function splitPart(part, at) {
  const lines = part.content.split('\n');
  const heading = headingOf(lines[at]);
  return [
    { ...part, content: lines.slice(0, at).join('\n').trim() },
    { title: heading?.title ?? '', content: lines.slice(heading ? at + 1 : at).join('\n').trim() },
  ];
}

export const wordsIn = (text) => text.match(/[\p{L}\p{N}]+/gu)?.length ?? 0;

// ---- what a word processor puts on the clipboard ----

const BLOCKS = new Set(['P', 'DIV', 'LI', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6', 'UL', 'OL', 'TABLE', 'TR', 'TD', 'TH', 'PRE', 'SECTION', 'ARTICLE', 'BODY']);
const SILENT = new Set(['STYLE', 'SCRIPT', 'TITLE', 'META', 'LINK', 'TEMPLATE', 'IMG']);

/** Is there anything in it the plain text does not have? */
export const hasHeadings = (html) => /<h[1-6][\s>]|class=["']?MsoTitle/i.test(html);

/** The HTML as a manuscript is written. `body` is from a DOMParser: nothing of it is ever put on the page. */
export function fromHtml(body) {
  const lines = [];
  let line = '';
  const end = (empty = false) => {
    const own = line.replace(/\s+/g, ' ').trim();
    line = '';
    if (own) lines.push(own);
    if (empty && lines.at(-1)) lines.push('');
  };
  const marked = (node, inside) => {
    const { fontWeight = '', fontStyle = '' } = node.style ?? {};
    const isBold = fontWeight ? Number(fontWeight) >= 600 || fontWeight === 'bold' : /^(B|STRONG)$/.test(node.tagName);
    const isItalic = fontStyle ? fontStyle === 'italic' : /^(I|EM)$/.test(node.tagName);
    const mark = `${isBold ? '**' : ''}${isItalic ? '*' : ''}`;
    const [, before, words, after] = /^(\s*)([\s\S]*?)(\s*)$/.exec(inside);
    return mark && words && !words.includes('*') ? `${before}${mark}${words}${mark}${after}` : inside;
  };
  /** The text of what is in a line. */
  const inline = (node) => {
    if (node.nodeType === 3) return node.data;
    if (node.nodeType !== 1 || SILENT.has(node.tagName)) return '';
    if (node.tagName === 'BR') return ' ';
    return marked(node, [...node.childNodes].map(inline).join(''));
  };
  const walk = (node, item = '') => {
    for (const child of node.childNodes) {
      if (child.nodeType !== 1 || !(BLOCKS.has(child.tagName) || child.querySelector(':is(p,div,li,h1,h2,h3,h4,h5,h6,blockquote,table)'))) {
        if (child.tagName === 'BR') end();
        else line += inline(child);
        continue;
      }
      if (!/^(?:-|\d+\.) $/.test(line)) end(); // The paragraph in a point of a list goes on after its sign.
      const tag = child.tagName;
      const level = /^H[1-6]$/.test(tag) ? Number(tag[1]) : /MsoTitle/.test(child.className) ? 1 : 0;
      if (level) {
        const words = inline(child).replace(/\*/g, '').replace(/\s+/g, ' ').trim();
        if (words) lines.push('', `${'#'.repeat(level)} ${words}`, '');
      } else if (tag === 'LI') {
        line = child.parentNode.tagName === 'OL' ? `${[...child.parentNode.children].indexOf(child) + 1}. ` : '- ';
        walk(child, tag);
        end();
      } else if (tag === 'BLOCKQUOTE') {
        const from = lines.length;
        walk(child);
        end();
        for (let i = from; i < lines.length; i++) if (lines[i]) lines[i] = `> ${lines[i]}`;
        lines.push('');
      } else {
        walk(child, item);
        end(!item);
      }
    }
  };
  walk(body);
  end();
  return lines.map((own) => own.replace(/^[·•▪o]\s{1,}(?=\S)/, '- ')).join('\n').replace(/\n{3,}/g, '\n\n').trim();
}
