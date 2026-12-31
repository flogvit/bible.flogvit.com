// What the buttons and the keys do with a manuscript (#581). It is Markdown, and the one who
// writes is not to need to know that. The same as Writing in the apps.
//
// Every change is `{ from, length, text, mark, marked }`: what is put in the place of what, and
// what is marked afterwards. `at` and `length` are what is marked now, or where one stands.

export const COMMANDS = ['heading', 'bold', 'italic', 'list', 'numbers', 'quote'];

export function edit(command, all, at, length = 0) {
  switch (command) {
    case 'bold': return around('**', all, at, length);
    case 'italic': return around('*', all, at, length);
    // Nothing, large, smaller, and nothing again.
    case 'heading': return lines(all, at, length, (line) => ['# ', '## '][/^#*/.exec(line)[0].length]?.concat(bare(line)) ?? bare(line));
    case 'list': return toggled(all, at, length, /^[-*] /, () => '- ');
    case 'numbers': return toggled(all, at, length, /^\d+[.)] /, (n) => `${n + 1}. `);
    case 'quote': return toggled(all, at, length, /^>/, () => '> ');
  }
}

/** A line without what it begins with. */
const bare = (line) => line.replace(/^\s*(#+\s*|[-*] |\d+[.)] |>\s?)/, '');

function around(sign, all, at, length) {
  const n = sign.length;
  // The signs stay at the words: «**word **» is not bold.
  let [from, to] = [at, at + length];
  while (from < to && /\s/.test(all[from])) from++;
  while (to > from && /\s/.test(all[to - 1])) to--;
  const inside = all.slice(from, to);
  // How many stars stand after each other from here: `*` is also a half of `**`.
  const run = (i, step) => { let k = 0; while (all[i + k * step] === '*') k++; return k; };
  const [before, after] = [run(from - 1, -1), run(to, 1)];
  const isOn = n > 1 ? before > 1 && after > 1 : before % 2 === 1 && after % 2 === 1;
  if (isOn) return { from: from - n, length: inside.length + 2 * n, text: inside, mark: from - n, marked: inside.length };
  // At the end of what is bold already: the words that come are not.
  if (length === 0 && after >= n && before === 0 && opens(all, at, sign)) return { from: at, length: 0, text: '', mark: at + n, marked: 0 };
  return { from, length: inside.length, text: sign + inside + sign, mark: from + n, marked: inside.length };
}

/** Whether the words right before `at` began with the sign on the same line. */
function opens(all, at, sign) {
  const line = all.slice(start(all, at), at);
  return line.split(sign).length % 2 === 0 && !/\s$/.test(line);
}

const start = (all, at) => (at === 0 ? 0 : all.lastIndexOf('\n', at - 1) + 1);
const end = (all, at) => { const i = all.indexOf('\n', at); return i < 0 ? all.length : i; };
/** What is marked down to the start of a line does not have that line in it. */
const lastOf = (all, at, length) => (length > 0 && all[at + length - 1] === '\n' ? at + length - 1 : at + length);

function lines(all, at, length, change) {
  const [from, to] = [start(all, at), end(all, lastOf(all, at, length))];
  const text = all.slice(from, to).split('\n').map(change).join('\n');
  // One line: one stands where one stood in the words. More: they are marked, to be done with again.
  return text.includes('\n')
    ? { from, length: to - from, text, mark: from, marked: text.length }
    : { from, length: to - from, text, mark: from + Math.max(0, text.length - Math.max(0, to - at - length)), marked: 0 };
}

function toggled(all, at, length, has, sign) {
  const written = all.slice(start(all, at), end(all, lastOf(all, at, length))).split('\n').filter(Boolean);
  const every = written.length > 0 && written.every((line) => has.test(line));
  let n = 0;
  return lines(all, at, length, (line) => (every ? bare(line) : !line.trim() && length > 0 ? line : sign(n++) + bare(line)));
}

/** Enter: a list goes on by itself, and ends when nothing is written in it. Null: an ordinary line. */
export function onward(all, at) {
  const from = start(all, at);
  const before = all.slice(from, at);
  const own = /^(\s*)([-*]|(\d+)([.)])|>) /.exec(before);
  if (!own) return null;
  if (own[0].length === before.length) return { from, length: before.length, text: '', mark: from, marked: 0 };
  const text = `\n${own[1]}${own[3] ? `${Number(own[3]) + 1}${own[4]}` : own[2]} `;
  return { from: at, length: 0, text, mark: at + text.length, marked: 0 };
}

/** A reference or a picture: `alone` has a line of its own, else it stands in the sentence. */
export function put(tag, alone, all, at, length = 0) {
  if (!alone) {
    const text = at === 0 || /[\s(«"“„]/.test(all[at - 1]) ? tag : ` ${tag}`;
    return { from: at, length, text, mark: at + text.length, marked: 0 };
  }
  let [from, to] = [at, at + length];
  while (from > 0 && /\s/.test(all[from - 1])) from--;
  while (to < all.length && /\s/.test(all[to])) to++;
  const text = `${from === 0 ? '' : '\n\n'}${tag}\n\n`;
  return { from, length: to - from, text, mark: from + text.length, marked: 0 };
}

/** In the middle of a sentence a reference is a part of it. In front of a heading it is not: it would no longer be one. */
export const isOnEmptyLine = (all, at) => {
  const line = all.slice(start(all, at), end(all, at));
  return !line.trim() || (at === start(all, at) && line.startsWith('#'));
};

export const applied = ({ from, length, text }, all) => all.slice(0, from) + text + all.slice(from + length);
