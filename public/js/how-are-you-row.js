// The row «How are you?» on the front page (#523). While the light is on, today's words
// stand in its place, and not a word about why.

import { el } from './dom.js';
import { DAYS, dayOf, lightOff, readLight } from './how-are-you-light.js';
import { readStrings } from './locale.js';

const ask = document.getElementById('hy-ask');
const light = ask && readLight();
if (light) {
  const t = readStrings(ask);
  const heading = ask.querySelector('h2');
  const page = ask.querySelector('a').pathname;
  const day = dayOf(light);
  if (day > DAYS) {
    lightOff();
    heading.textContent = t('weekOver');
  } else {
    const words = light.week[day - 1];
    const card = el('a', 'hy-light');
    card.href = `${page}#today`;
    const text = el('span');
    text.append(el('small', '', t('today')), el('b', '', words.ref), el('i', '', words.first));
    card.append(ask.querySelector('template').content.cloneNode(true), text);
    const now = el('a', 'hy-now', t('now'));
    now.href = page;
    heading.className = 'sr-only';
    heading.textContent = t('today');
    ask.replaceChildren(heading, card, now);
  }
}
