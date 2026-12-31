// The reader's own pictures for a manuscript (#581): choosing them, making them small enough, and the
// shelf of those that are there from before. They are kept on the account (src/lib/pictures.ts).

import { el } from './dom.js';
import { intlLocale } from './locale.js';

/** As wide as a large screen needs it. */
const MOST_ACROSS = 2560;

/**
 * The picture made anew, the right way up and no larger than it needs to be. Nothing the camera wrote
 * in it comes along: not where it was taken, and not when.
 */
async function smaller(file) {
  let picture;
  try {
    picture = await createImageBitmap(file);
  } catch {
    throw new Error('pic.notPicture');
  }
  const scale = Math.min(1, MOST_ACROSS / Math.max(picture.width, picture.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.max(1, Math.round(picture.width * scale));
  canvas.height = Math.max(1, Math.round(picture.height * scale));
  canvas.getContext('2d').drawImage(picture, 0, 0, canvas.width, canvas.height);
  picture.close();
  const as = (type, quality) => new Promise((done) => canvas.toBlob(done, type, quality));
  // What may be seen through stays so. (Safari makes a PNG of what is asked for as WebP.)
  return /png|webp|gif|svg/.test(file.type) ? as('image/webp', 0.9) : as('image/jpeg', 0.86);
}

const REFUSED = { full: 'pic.full', many: 'pic.full', large: 'pic.full', not_a_picture: 'pic.notPicture' };

/** Keep the picture; what stops it is thrown with the key of what to say. */
export async function sendPicture(file) {
  const body = await smaller(file);
  const res = await fetch('/api/pictures', { method: 'POST', headers: { 'content-type': body.type }, body }).catch(() => null);
  const answer = await res?.json().catch(() => null);
  if (!res?.ok) throw new Error(REFUSED[answer?.error] ?? 'pic.failed');
  return answer.picture;
}

const size = (bytes) => {
  const [n, unit] = bytes >= 1e9 ? [bytes / 1e9, 'gigabyte'] : [bytes / 1e6, 'megabyte'];
  return new Intl.NumberFormat(intlLocale(), { style: 'unit', unit, maximumFractionDigits: n < 10 ? 1 : 0 }).format(n);
};

/** Fill the sheet `box`. `onPut` is given the pictures that are to stand in the text. */
export function pictureShelf(box, { t, onPut }) {
  const said = box.querySelector('[data-pic-said]');
  const mine = box.querySelector('[data-pic-mine]');
  const list = box.querySelector('[data-pic-list]');
  const input = box.querySelector('[data-pic-file]');

  const card = (picture) => {
    const li = el('li');
    const put = el('button', 'ms-shelf-put');
    put.type = 'button';
    put.setAttribute('aria-label', `${t('pic.put')}, ${new Date(picture.createdAt).toLocaleString(intlLocale())}`);
    const img = el('img');
    img.src = picture.path;
    img.alt = '';
    img.loading = 'lazy';
    put.append(img);
    put.addEventListener('click', () => onPut([picture]));
    const remove = el('button', 'fl-chip', t('pic.remove'));
    remove.type = 'button';
    remove.addEventListener('click', async () => {
      if (!remove.classList.contains('is-sure')) {
        remove.classList.add('is-sure');
        remove.textContent = t('pic.sure');
        return;
      }
      const res = await fetch(`/api/pictures/${picture.id}`, { method: 'DELETE' }).catch(() => null);
      if (res?.ok) fill();
      else said.textContent = t('pic.failed');
    });
    li.append(put, remove);
    return li;
  };

  async function fill() {
    const res = await fetch('/api/pictures').catch(() => null);
    if (!res?.ok) return;
    const { pictures, room } = await res.json();
    mine.hidden = pictures.length === 0 && !room;
    list.replaceChildren(...pictures.map(card));
    box.querySelector('[data-pic-room]').textContent = room ? t('pic.used', { used: size(room.usedBytes), all: size(room.quotaBytes) }) : '';
  }
  fill();

  input.addEventListener('change', async () => {
    const files = [...input.files];
    input.value = '';
    if (!files.length || !window.fvPlus?.gate(t('nav.manuscripts'))) return;
    input.disabled = true;
    said.textContent = t('pic.sending');
    const kept = [];
    try {
      for (const file of files) kept.push(await sendPicture(file));
      onPut(kept);
    } catch (e) {
      // Those that were kept are on the shelf.
      said.textContent = t(e.message);
      fill();
    } finally {
      input.disabled = false;
    }
  });
}
