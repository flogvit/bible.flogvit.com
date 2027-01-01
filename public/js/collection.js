// The page of a collection of one's own manuscripts (#688): /manuskripter/samling/<id>.

import { collectionPath, KIND, nameOf, partList, partPath } from './collection-views.js';
import { deleteCollection, findCollection, partsOf, placeIn } from './collections.js';
import { localeHref, readStrings } from './locale.js';
import { heldOf } from './manuscript-versions.js';
import { publishBlock, shareBlock } from './share-blocks.js';
import { lastHeld } from './version-views.js';

const t = readStrings(document.body);
const root = document.querySelector('[data-collection]');
const $ = (name) => root.querySelector(`[data-co-${name}]`);
const { id } = root.dataset;

let isMade = false;
function paint() {
  const collection = findCollection(id);
  root.hidden = !collection;
  document.querySelector('[data-empty]').hidden = Boolean(collection);
  if (!collection) return;
  $('name').textContent = nameOf(collection);
  $('kind').textContent = t(KIND[collection.kind] ?? KIND.book);
  $('about').textContent = collection.description ?? '';
  $('about').hidden = !collection.description;
  const parts = partsOf(collection);
  $('none').hidden = parts.length > 0;
  $('list').replaceChildren(partList(collection, { under: (dev) => lastHeld(heldOf(dev)[0]) }));
  const last = parts.find((dev) => dev.id === placeIn(id));
  const go = $('go');
  go.hidden = parts.length === 0;
  if (parts.length > 0) {
    go.href = partPath(collection, last ?? parts[0]);
    go.textContent = last ? t('co.goOn', { name: nameOf(last) }) : t('co.begin');
  }
  $('edit').href = collectionPath(collection, '/rediger');
  if (isMade) return;
  isMade = true;
  $('share').append(shareBlock(id, t('co.shareHint')), publishBlock(id, t('co.publishHint'), '/manuskripter/katalog'));
}
paint();
document.addEventListener('bibel:sync-rebuilt', paint);

// What is in it may be a year's work: the one who deletes says what becomes of it.
$('delete').addEventListener('click', () => {
  $('sure').hidden = false;
  $('sure').querySelector('button').focus();
});
$('sure').addEventListener('click', (e) => {
  const button = e.target.closest('button');
  if (!button || !window.fvPlus?.gate(t('nav.manuscripts'))) return;
  if ('coStop' in button.dataset) {
    $('sure').hidden = true;
    return $('delete').focus();
  }
  deleteCollection(id, 'coAll' in button.dataset);
  location.href = localeHref('/manuskripter');
});
