// Who lived at the same time (docs/claude/samtidige.md): a slider for each time, and
// a card for each person. Without it the bars and the names stand there as they are.
import { sharedYears, span } from './life-years.js';
import { intlLocale, readStrings } from './locale.js';

const root = document.querySelector('[data-lifetimes]');
const { adam, abraham, people, met } = JSON.parse(root.querySelector('[data-lives]').textContent);
const t = readStrings(document.body);
const years = (n) => new Intl.NumberFormat(intlLocale(), { style: 'unit', unit: 'year', unitDisplay: 'long' }).format(n);
const sayYear = (year) => (year < abraham ? t('life.yearAfter', { n: year - adam }) : t(year < 0 ? 'tl.bc' : 'tl.ad', { year: Math.abs(year) }));

// ── The slider of each time ──

for (const era of root.querySelectorAll('.lt-era')) {
  const slider = era.querySelector('input');
  const line = era.querySelector('.lt-now');
  const rows = [...era.querySelectorAll('[data-life]')];
  const [from, to] = [Number(era.dataset.from), Number(era.dataset.to)];
  const show = () => {
    // There is no year 0.
    const year = Number(slider.value) || 1;
    let alive = 0;
    for (const row of rows) {
      const life = people[row.dataset.life];
      const here = life.from <= year && year <= life.to;
      if (here) alive++;
      row.classList.toggle('is-alive', here);
      row.querySelector('.lt-age').textContent = here && (life.known === 'told' || life.known === 'about') ? span(life.from, year) : '';
    }
    line.style.setProperty('--at', (year - from) / (to - from));
    era.querySelector('[data-year]').textContent = sayYear(year);
    era.querySelector('[data-count]').textContent = t('life.count', { n: alive });
    slider.setAttribute('aria-valuetext', `${sayYear(year)}, ${t('life.count', { n: alive })}`);
  };
  era.classList.add('is-ready');
  line.hidden = false;
  era.querySelector('.lt-at').hidden = false;
  slider.addEventListener('input', show);
  show();
}

// ── The card of a person ──

const card = root.querySelector('.lt-card');
const personAt = () => {
  const id = decodeURIComponent(location.hash.slice(1));
  return Object.hasOwn(people, id) ? id : null;
};

/** How long the two lived at the same time, as surely as we know it. */
function sharedText(a, b) {
  // As surely as we know it: the years we meet them, not the life drawn around those.
  const sure = ({ from, to, met }) => (met ? { from: met[0], to: met[1] } : { from, to });
  const n = sharedYears(sure(a), sure(b));
  const known = [a.known, b.known];
  if (known.includes('time')) return t('life.sameTime');
  if (!n) return t('life.sameTime');
  if (known.includes('seen')) return t('life.atLeast', { years: years(n) });
  return known.includes('about') ? t('life.roughly', { years: years(n) }) : years(n);
}

function row(id, me, verse) {
  const li = document.createElement('li');
  const link = document.createElement('a');
  link.href = `#${id}`;
  link.textContent = people[id].name;
  const says = document.createElement('span');
  says.textContent = sharedText(me, people[id]);
  li.append(link, says);
  if (verse) {
    const at = document.createElement('a');
    [at.textContent, at.href] = verse;
    li.append(at);
  }
  return li;
}

function openCard(id) {
  const me = people[id];
  const meetings = new Map(met.flatMap(([a, b, label, href]) => (a === id ? [[b, [label, href]]] : b === id ? [[a, [label, href]]] : [])));
  const others = Object.keys(people).filter((other) => other !== id && sharedYears(me, people[other]) !== null);
  // Those the Bible tells most about come first.
  others.sort((a, b) => (people[a].known === 'time') - (people[b].known === 'time'));
  const fill = (part, ids) => {
    const box = card.querySelector(part);
    box.hidden = ids.length === 0;
    box.querySelector('ul').replaceChildren(...ids.map((other) => row(other, me, meetings.get(other))));
  };
  fill('[data-met]', others.filter((other) => meetings.has(other)));
  fill('[data-also]', others.filter((other) => !meetings.has(other)));
  const name = card.querySelector('h2');
  name.textContent = me.name;
  card.querySelector('[data-when]').textContent = t({ seen: 'life.known', time: 'life.around' }[me.known] ?? 'life.lived', { years: me.years })
    + (me.known === 'told' ? ` (${years(span(me.from, me.to))})` : '');
  // What is said of Jesus under the bars is said here too.
  const risen = id === 'jesus' ? root.querySelector('#tid-jesus .lt-note').cloneNode(true).childNodes : [];
  card.querySelector('[data-risen]').replaceChildren(...risen);
  Object.assign(card.querySelector('[data-read]'), { href: me.href, textContent: t('life.read', { name: me.name }) });
  // From those we know best to everyone, on the page of the time this life began in.
  const everyone = card.querySelector('[data-everyone]');
  if (everyone) everyone.href = `${Object.entries(JSON.parse(everyone.dataset.of)).findLast(([, from]) => from <= me.from)[0]}#${id}`;
  history.replaceState(history.state, '', `#${id}`);
  if (!card.open) card.showModal();
  card.scrollTop = 0;
  name.focus();
}

root.addEventListener('click', (e) => {
  if (e.metaKey || e.ctrlKey || e.shiftKey) return;
  const id = card.contains(e.target) ? e.target.closest('a[href^="#"]')?.hash.slice(1) : e.target.closest('[data-life] > a')?.parentElement.dataset.life;
  if (id) {
    e.preventDefault();
    openCard(id);
  } else if (e.target === card || e.target.closest('[data-close]')) card.close();
});
card.addEventListener('close', () => history.replaceState(history.state, '', location.pathname + location.search));

const open = () => { const id = personAt(); if (id) openCard(id); };
addEventListener('hashchange', open);
open();
