// Island: approve and reject on the review page (#433). `seen` is when the text on the page was
// submitted: if the author has sent a new one since, the server refuses, and nobody approves
// a text they have not read.

import { readStrings } from './locale.js';

const t = readStrings(document.body);
const csrf = document.querySelector('[data-review]')?.dataset.review ?? '';

for (const entry of document.querySelectorAll('[data-slug]')) {
  const status = entry.querySelector('[data-status]');
  const note = entry.querySelector('textarea');
  const buttons = entry.querySelectorAll('button');

  const decide = async (decision) => {
    const isNo = decision === 'rejected' || decision === 'removed';
    if (isNo && !note.value.trim()) {
      status.textContent = t('pub.reasonNeeded');
      note.focus();
      return;
    }
    for (const b of buttons) b.disabled = true;
    try {
      const res = await fetch('/api/publications/decide', {
        method: 'POST',
        headers: { 'content-type': 'application/json', 'x-csrf': csrf },
        body: JSON.stringify({ slug: entry.dataset.slug, status: decision, note: isNo ? note.value : '', seen: Number(entry.dataset.seen) }),
      });
      if (res.status !== 409 && !res.ok) throw new Error(String(res.status));
      status.textContent = t(res.status === 409 ? 'pub.changed' : isNo ? 'pub.statusRejected' : 'pub.statusApproved');
      if (res.ok) entry.dataset.done = '';
    } catch {
      status.textContent = t('pub.error');
      for (const b of buttons) b.disabled = false;
    }
  };
  for (const b of buttons) b.addEventListener('click', () => decide(b.dataset.decide));
}
