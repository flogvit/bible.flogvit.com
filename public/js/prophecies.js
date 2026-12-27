// The arcs on /profetier answer to what the reader has chosen: the prophecies
// that are open, or else the topic. The others fade.

const arcs = document.querySelector('.pr-arcs');
const show = () => {
  const open = [...document.querySelectorAll('[data-prophecy][open]')].map((row) => row.dataset.prophecy);
  const topic = document.querySelector('[data-group-chips] [aria-pressed="true"]')?.value;
  arcs.classList.toggle('is-chosen', open.length > 0 || Boolean(topic));
  for (const arc of arcs.querySelectorAll('path')) {
    arc.classList.toggle('is-on', open.length ? open.includes(arc.dataset.arc) : arc.dataset.topic === topic);
  }
};
document.addEventListener('toggle', show, true);
document.querySelector('[data-group-chips]')?.addEventListener('click', show);
