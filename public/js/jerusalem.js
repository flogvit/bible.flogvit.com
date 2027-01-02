// Jerusalem through the ages (docs/claude/jerusalem.md). The page is a list of times that can be read as it
// is. Here it becomes one hill and a handle: what stands on the hill is drawn for wherever the handle is, and
// the words are those of the nearest time. A reader who wants no movement has the handle too, and goes straight
// from one time to the next. Nothing moves for more than 5 seconds after the handle has stopped.

import { clamp, mix, smooth } from './inside-world.js';
import { hill, look, SKY_ENDS, TIMES } from './jerusalem-world.js';
import { glow, heavens, painted } from './painted.js';
import { css } from './walk-world.js';

const REST_AFTER = 5;
/** How long a time is looked at when the years go by themselves. */
const LOOK = 4.2;
const LAST = TIMES.length - 1;
/** What the sky is made a little darker with behind white words, and lighter with behind dark ones. */
const [NIGHT, DAY] = [[8, 14, 26], [255, 246, 226]];

/** How light a colour is to the eye, from 0 to 1 (WCAG). */
const light = (c) => [0.2126, 0.7152, 0.0722].reduce((sum, part, i) => { const v = c[i] / 255; return sum + part * (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4); }, 0);

const root = document.querySelector('[data-jerusalem]');
if (root) fetch(root.dataset.jerusalem).then((res) => res.text()).then(painted).then((drawings) => open(root, drawings));

function open(root, drawings) {
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  const isStill = () => still.matches || document.documentElement.dataset.motion === 'off';
  const canvas = root.querySelector('.jeru-hill');
  const ink = canvas.getContext('2d', { alpha: false });
  const [bar, track, year, says] = ['.jeru-time', '.jeru-track', '.jeru-year', '[data-says]'].map((it) => root.querySelector(it));
  const handle = track.querySelector('input');
  const marks = [...track.querySelectorAll('.jeru-marks li')];
  const play = root.querySelector('[data-play]');
  const steps = [...root.querySelectorAll('[data-by]')];
  const times = [...root.querySelectorAll('.jeru-times > li')].map((el) => ({ el, title: el.querySelector('h2').textContent, when: el.dataset.when, year: el.dataset.year === undefined ? null : Number(el.dataset.year) }));

  /** Where we are in time: 0 is the first and LAST the last. */
  let t = 0;
  let here = -1;
  /** On the way to a time by itself: from where, to where, and since when. */
  let way = null;
  /** Where the hand has pulled the handle to. */
  let pulled = null;
  let playing = false;
  let waits = 0;
  let clock = 0;
  let moved = 0;
  let before = 0;
  let frame = 0;
  let size = null;

  /* ── What is seen ── */

  function fit() {
    const [all, beside] = [canvas.getBoundingClientRect(), root.querySelector('.jeru-times').getBoundingClientRect()];
    const sharp = Math.min(devicePixelRatio || 1, 2);
    const [W, H] = [Math.max(1, Math.round(all.width)), Math.max(1, Math.round(all.height))];
    canvas.width = W * sharp;
    canvas.height = H * sharp;
    ink.setTransform(sharp, 0, 0, sharp, 0, 0);
    // On a wide screen the words stand beside the hill, and the handle below it.
    const below = bar.getBoundingClientRect();
    const over = below.height > 0 && below.top < all.bottom - 2;
    const left = over ? beside.right - all.left : 0;
    size = { W, H, floor: over ? below.top - all.top - 6 : H, wide: W - left, middle: (W + left) / 2, words: root.querySelector('.jeru-start h1').getBoundingClientRect().bottom + root.querySelector('.jeru-start p').offsetHeight - all.top };
    for (const [name, h] of Object.entries(largest())) drawings.ready(name, h);
    draw();
  }

  /** How large each drawing is at the most, at the times the reader stops at. */
  function largest() {
    const out = {};
    TIMES.forEach((_, i) => {
      const { scale } = look(i, size);
      for (const op of hill(i).ops) if (op.art) out[op.art] = Math.max(out[op.art] ?? 0, op.h * scale);
    });
    return out;
  }

  /** White words or dark ones over the hill, and how much darker or lighter it must be behind them: what takes the least. */
  function words(sky, hills, glare, y) {
    const level = y(SKY_ENDS);
    const behind = [0.12, 0.5, 1].flatMap((part) => {
      const at = size.words * part;
      const on = clamp(at / level) * 1.999;
      const colors = [mix(sky[Math.floor(on)], sky[Math.floor(on) + 1], on % 1), ...hills.filter(({ top }) => at > y(top)).map(({ c }) => c)];
      return at > y(hills[0].top) + 30 ? colors.slice(1) : colors;
    });
    // The light from the city that comes down lies over it all, more in one place than in another.
    const lit = glare ? [...behind, ...behind.map((c) => mix(c, [255, 247, 214], glare))] : behind;
    const need = (shade, good) => { let a = 0; while (a < 0.8 && !lit.every((c) => good(light(mix(c, shade, a))))) a += 0.04; return a; };
    // On the way, what burns or comes down passes behind them too.
    const [on, lands] = [Math.abs(t - Math.round(t)) > 0.05 ? 0.16 : 0, glare > 0.01 && glare < 0.37];
    const [white, dark] = [lands ? 0.8 : need(NIGHT, (l) => l < 0.145) + on, lands ? 1 : need(DAY, (l) => l > 0.235) + on];
    // It does not change back and forth where the two are about the same.
    if (Math.abs(white - dark) > 0.07) root.classList.toggle('is-bright', dark < white);
    root.style.setProperty('--shade', (root.classList.contains('is-bright') ? dark : white).toFixed(2));
  }

  function draw() {
    const v = look(t, size);
    const { ops, sky, near, hills, glare } = hill(t, clock);
    const [x, y] = [(n) => n * v.scale + v.x, (n) => n * v.scale + v.y];
    heavens(ink, { W: size.W, level: y(SKY_ENDS), middle: size.middle }, sky, clock);
    const [from, to] = [-40, size.W + 40];
    for (const op of ops) {
      if (op.q) {
        // What is small and out of sight is not drawn.
        const first = x(op.q[0][0]);
        if (op.q.length < 12 && (first < from || first > to)) continue;
        ink.globalAlpha = op.a;
        ink.fillStyle = css(op.c);
        ink.beginPath();
        for (const [px, py] of op.q) ink.lineTo(x(px), y(py));
        ink.fill();
      } else if (op.glow) glow(ink, { glow: [x(op.glow[0]), y(op.glow[1]), op.glow[2] * v.scale], c: op.c, a: op.a });
      else {
        const box = drawings.boxes[op.art];
        // A person is as wide as the drawing is, and stands in the middle of it.
        const wide = op.w ?? (op.h * box[2]) / box[3];
        const built = op.built ?? 1;
        ink.globalAlpha = op.a;
        drawings.draw(ink, { art: op.art, x: x(op.w ? op.x : op.x - wide / 2), y: y(op.y + op.h * (1 - built)), w: wide * v.scale, h: op.h * built * v.scale, top: 1 - built, part: built, flip: op.flip, tints: op.tints });
      }
    }
    ink.globalAlpha = 1;
    root.style.setProperty('--under', css(near));
    words(sky.sky, hills, glare, y);
  }

  /* ── The handle, and the words of the nearest time ── */

  /** «ca. 2083 f.Kr.» where the reader stops, and the years rolling by on the way. */
  function yearAt(at) {
    const nearest = times[Math.round(at)];
    const [a, b] = [times[Math.floor(at)], times[Math.ceil(at)]];
    if (Math.abs(at - Math.round(at)) < 0.03 || a.year === null || b.year === null) return nearest.when;
    const n = Math.round(a.year + (b.year - a.year) * (at - Math.floor(at))) || 1;
    return `${Math.abs(n)} ${year.dataset[n < 0 ? 'before' : 'after']}`;
  }

  function show() {
    track.style.setProperty('--at', t / LAST);
    if (Math.abs(Number(handle.value) - t) > 0.004 && pulled === null) handle.value = t;
    year.textContent = yearAt(t);
    const nearest = Math.round(t);
    if (nearest === here) return;
    here = nearest;
    times.forEach(({ el }, i) => el.classList.toggle('is-here', i === here));
    marks.forEach((mark, i) => mark.classList.toggle('is-past', i <= here));
    handle.setAttribute('aria-valuetext', named(here));
    steps.forEach((step) => step.toggleAttribute('disabled', false));
    steps[0].setAttribute('aria-disabled', String(here === 0));
    steps[1].setAttribute('aria-disabled', String(here === LAST));
  }

  /** «Salem, ca. 2083 f.Kr.» */
  const named = (at) => `${times[at].title}, ${times[at].when.charAt(0).toLowerCase()}${times[at].when.slice(1)}`;

  /** The reader has come to a time: it has an address. */
  function arrived() {
    history.replaceState(history.state, '', here ? `#${TIMES[here].id}` : location.pathname + location.search);
  }

  function tick(now) {
    frame = 0;
    const step = Math.min(0.05, (now - before) / 1000);
    before = now;
    clock += step;
    if (pulled !== null) {
      t += (pulled - t) * (isStill() ? 1 : 1 - Math.exp(-step * 13));
      if (Math.abs(pulled - t) < 0.002) t = pulled;
      moved = clock;
    } else if (way) {
      const u = way.takes ? clamp((clock - way.since) / way.takes) : 1;
      t = way.from + (way.to - way.from) * smooth(u);
      moved = clock;
      if (u === 1) {
        way = null;
        arrived();
      }
    } else if (playing && clock - moved > LOOK && (waits += step) > 0) {
      if (here === LAST) stop();
      else go(here + 1);
    }
    show();
    draw();
    if (pulled !== null || way || playing || (!isStill() && clock - moved < REST_AFTER)) run();
  }
  function run() {
    if (frame) return;
    if (performance.now() - before > 200) before = performance.now();
    frame = requestAnimationFrame(tick);
  }

  /* ── The ways to move ── */

  function used() {
    root.classList.add('is-used');
  }

  /** To a time by itself: longer the further it is, but never long. */
  function go(to) {
    const at = clamp(to, 0, LAST);
    pulled = null;
    waits = 0;
    way = { from: t, to: at, since: clock, takes: isStill() ? 0 : Math.min(3.2, 0.5 + Math.abs(at - t) * 1.5) };
    run();
  }

  function stop() {
    playing = false;
    play.setAttribute('aria-pressed', 'false');
    root.classList.remove('is-playing');
  }

  /** One who reads with the ears is told where a button led: the handle says it by itself. */
  const tell = (at) => { says.textContent = `${named(at)}: ${times[at].el.querySelector('.jeru-says').textContent}`; };
  const next = (by) => clamp((way ? way.to : Math.round(t)) + by, 0, LAST);

  for (const step of steps) step.addEventListener('click', () => {
    const at = next(Number(step.dataset.by));
    stop();
    used();
    if (at === here && !way) return;
    go(at);
    tell(at);
  });
  play.addEventListener('click', () => {
    used();
    if (playing) return stop();
    playing = true;
    play.setAttribute('aria-pressed', 'true');
    root.classList.add('is-playing');
    go(here === LAST ? 0 : here + 1);
  });

  handle.addEventListener('input', () => {
    stop();
    used();
    way = null;
    pulled = Number(handle.value);
    run();
  });
  /** Let go: to the nearest time, or the next one in the direction it was pulled. */
  let began = 0;
  const settle = (at) => {
    const nearest = Math.round(at);
    go(nearest === began && Math.abs(at - began) > 0.14 ? began + Math.sign(at - began) : nearest);
  };
  handle.addEventListener('pointerdown', () => { began = here; });
  handle.addEventListener('change', () => {
    if (pulled !== null) settle(pulled);
    began = here;
  });
  handle.addEventListener('keydown', (e) => {
    const to = { ArrowLeft: next(-1), ArrowDown: next(-1), ArrowRight: next(1), ArrowUp: next(1), PageDown: next(-3), PageUp: next(3), Home: 0, End: LAST }[e.key];
    if (to === undefined || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    stop();
    used();
    go(to);
  });
  // The arrows do the same wherever the reader is on the page, as long as nothing else wants them.
  document.addEventListener('keydown', (e) => {
    if (e.defaultPrevented || e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !/^Arrow(Left|Right)$/.test(e.key)) return;
    if (e.target !== document.body && !root.contains(e.target)) return;
    stop();
    used();
    go(next(e.key === 'ArrowLeft' ? -1 : 1));
  });
  track.querySelector('.jeru-marks').addEventListener('click', (e) => {
    const mark = e.target.closest('[data-to]');
    if (!mark) return;
    stop();
    used();
    go(Number(mark.dataset.to));
  });

  // The picture itself: a finger to the left is forward in time, as when one turns a page. Up and down is still the page's.
  let hold = null;
  canvas.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    hold = { id: e.pointerId, x: e.clientX, from: t, far: false };
    began = here;
  });
  canvas.addEventListener('pointermove', (e) => {
    if (hold?.id !== e.pointerId) return;
    const by = hold.x - e.clientX;
    if (!hold.far && Math.abs(by) < 6) return;
    if (!hold.far) {
      hold.far = true;
      canvas.setPointerCapture(e.pointerId);
      root.classList.add('is-held');
      stop();
      used();
      way = null;
    }
    pulled = clamp(hold.from + by / Math.min(420, size.wide * 0.62), 0, LAST);
    run();
  });
  const loose = (e) => {
    if (hold?.id !== e.pointerId) return;
    if (hold.far) settle(pulled ?? t);
    hold = null;
    root.classList.remove('is-held');
  };
  canvas.addEventListener('pointerup', loose);
  canvas.addEventListener('pointercancel', loose);

  /* ── Begin ── */

  const addressed = () => TIMES.findIndex(({ id }) => `#${id}` === location.hash);
  /** The browser has gone to the address in the list. The picture begins at the top. */
  const toTop = () => scrollTo({ top: 0, behavior: 'instant' });
  addEventListener('hashchange', () => {
    const at = addressed();
    if (at < 0) return;
    toTop();
    stop();
    used();
    if (at !== here || way) go(at);
  });
  t = Math.max(0, addressed());
  root.classList.toggle('is-used', t > 2);
  root.classList.add('is-on', 'is-ready');
  show();
  new ResizeObserver(fit).observe(canvas);
  fit();
  if (addressed() >= 0) toTop();
  document.addEventListener('visibilitychange', () => { if (!document.hidden && (playing || way)) run(); });
  run();
}
