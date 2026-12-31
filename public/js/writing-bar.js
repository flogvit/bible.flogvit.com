// The way back to the manuscript one is writing (#581), under the header of every other page: one goes
// away to look something up, and what one finds is put in where one was writing. Loaded by chrome.js
// when there is a manuscript to go back to.

import { el } from './dom.js';
import { localeHref, readStrings } from './locale.js';
import { parseVerseHash } from './verse-hash.js';
import { parseVerseListRef } from './verse-list.js';
import { readWriting, writeWriting } from './writing-now.js';

const PAGES = [
  ['person', /^\/personer\/([^/]+)$/],
  ['historie', /^\/historier\/([^/]+)$/],
  ['tema', /^\/temaer\/([^/]+)$/],
  ['parallell', /^\/paralleller\/([^/]+)$/],
  ['tall', /^\/tall\/(\d+)$/],
  ['dag', /^\/(?:dager|lesetekster)\/([^/]+)$/],
  ['plan', /^\/leseplan\/(?!ny$)([^/]+)$/],
  ['kart', /^\/(kart)$/],
];

const nameOf = (selector) => document.querySelector(selector)?.textContent.trim().replace(/\s+/g, ' ');

/** What the open page is about, as it can be put into a manuscript, or null. `path` is without the language. */
export function thisPage(path = location.pathname.replace(/^\/[a-z]{2}(?=\/|$)/, ''), hash = location.hash) {
  path = decodeURIComponent(path);
  const id = decodeURIComponent(hash.slice(1));
  const own = id && document.getElementById(id);
  const title = nameOf('main h1');
  if (path === '/tidslinje/vandring') return own ? { kind: 'vandring', id, title: nameOf(`#${CSS.escape(id)} h2`) ?? title } : null;
  if (path === '/profetier') return own && id.startsWith('profeti-') ? { kind: 'profeti', id: id.slice(8), title: nameOf(`#${CSS.escape(id)} .fl-row-name, [id="${CSS.escape(id)}"] summary`) } : null;
  const period = /^\/tidslinje\/([^/]+)$/.exec(path)?.[1];
  if (period === 'samtidige') return null;
  if (period) {
    const event = own && nameOf(`#${CSS.escape(id)} .fl-row-name`);
    return { kind: 'tid', id: event ? `${period}/${id}` : period, title: event || title };
  }
  for (const [kind, pattern] of PAGES) {
    const m = pattern.exec(path);
    if (m) return title ? { kind, id: kind === 'kart' ? 'all' : m[1], title } : null;
  }
  const chapter = /^\/([^/]+)\/(\d+)$/.exec(path);
  if (!chapter || !document.querySelector('.rd-page')) return null;
  // The verses that are chosen in the panel, or those the address says.
  const link = document.querySelector('[data-manuscript-new]');
  const chosen = link?.checkVisibility?.() && parseVerseListRef([...new URL(link.href).searchParams.values()][0]);
  const verses = chosen || parseVerseHash(hash);
  return { kind: 'ref', slug: chapter[1], chapter: Number(chapter[2]), start: verses?.start, end: verses ? Math.max(verses.start, verses.end || 0) : undefined, title };
}

export function showWay() {
  const writing = readWriting();
  if (!writing) return;
  const t = readStrings(document.body);
  const bar = el('div', 'writing-bar');
  const back = el('a', 'writing-back');
  // The short one where there is little room (styles.css).
  back.append(el('span', 'writing-back-long', t('ms.back')), el('span', 'writing-back-short', `← ${t('ms.backShort')}`));
  back.setAttribute('aria-label', t('ms.back'));
  back.href = localeHref(`/manuskripter/${writing.slug}/rediger`);
  back.title = writing.title;
  const insert = el('button', 'fl-chip');
  insert.type = 'button';
  const close = el('button', 'icon-btn', '✕');
  close.type = 'button';
  close.setAttribute('aria-label', t('common.close'));
  bar.append(back, insert, close);

  let page = null;
  const look = () => {
    page = thisPage();
    insert.hidden = !page;
    if (!page) return;
    const [mark, dash] = writing.marks ?? [':', '-'];
    const verses = page.start ? `${mark}${page.start}${page.end > page.start ? dash + page.end : ''}` : '';
    insert.textContent = t('ms.here', { name: `${page.title}${verses}` });
  };
  look();
  addEventListener('hashchange', look);
  // The walk writes where one stands in the address, and the panel of a verse opens, without saying so.
  let timer = 0;
  const later = () => {
    clearTimeout(timer);
    timer = setTimeout(look, 700);
  };
  addEventListener('scroll', later, { passive: true });
  document.addEventListener('click', (e) => bar.contains(e.target) || (clearTimeout(timer), (timer = setTimeout(look, 60))));

  insert.addEventListener('click', () => {
    look();
    writeWriting({ ...writing, put: page });
    location.href = back.href;
  });
  close.addEventListener('click', () => {
    writeWriting(null);
    bar.remove();
  });
  document.querySelector('.site-header').append(bar);
}
showWay();
