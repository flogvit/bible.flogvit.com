// One gospel at a time on a narrow screen, or two beside each other (#343).
// Without JavaScript every text is on the page, one below the other. On a wide
// screen the style shows them all.

const choice = document.querySelector('[data-parallel-choice]');
if (choice) {
  const tabs = [...choice.querySelectorAll('[data-gospel]')];
  const two = choice.querySelector('[data-parallel-two]');
  const texts = document.querySelector('.pa-texts');
  /** The gospels last chosen, the newest at the end. */
  let chosen = tabs.slice(0, 2).map((b) => b.dataset.gospel).reverse();

  const show = () => {
    const shown = chosen.slice(two?.checked ? -2 : -1);
    for (const tab of tabs) tab.setAttribute('aria-pressed', String(shown.includes(tab.dataset.gospel)));
    for (const text of texts.children) text.classList.toggle('is-off', !shown.includes(text.dataset.gospel));
    texts.classList.toggle('is-two', shown.length === 2);
  };
  for (const tab of tabs) {
    tab.addEventListener('click', () => {
      chosen = [...chosen.filter((g) => g !== tab.dataset.gospel), tab.dataset.gospel];
      show();
    });
  }
  two?.addEventListener('change', show);
  choice.hidden = false;
  show();
}
