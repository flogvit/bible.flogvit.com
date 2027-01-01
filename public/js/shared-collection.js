// A book or a series somebody has shared (#688): where the reader is in it, for the next time.

import { keepPlace, placeIn } from './collections.js';
import { foldsAway } from './fold-away.js';
import { readStrings } from './locale.js';

const root = document.querySelector('[data-shared-collection]');
const { sharedCollection: key, at } = root.dataset;
if (at) {
  keepPlace(key, Number(at));
  foldsAway(root.querySelector('.fl-bar'));
} else {
  const last = root.querySelectorAll('.co-parts a')[placeIn(key) - 1];
  if (last) Object.assign(root.querySelector('[data-co-go]'), { href: last.href, textContent: readStrings(document.body)('co.goOn', { name: last.textContent }) });
}
