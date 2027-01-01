// A list that lies over the page is put away by a press beside it, or with Escape.

export function foldsAway(details) {
  document.addEventListener('click', (e) => { if (!details.contains(e.target)) details.open = false; });
  details.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !details.open) return;
    details.open = false;
    details.querySelector('summary').focus();
  });
}
