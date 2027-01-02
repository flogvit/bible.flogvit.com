// The walk through time (docs/claude/vandring.md).
//
// The page is a list of stops that can be read as it is. Here it becomes a road:
// scrolling down is walking forward, and the stops come nearer along it. The sky
// and the land are drawn on canvases from the names each stop carries; the
// drawings are the page's own. Nothing moves for more than 4.5 seconds after the
// reader has stopped, and a reader who wants no movement keeps the list.
//
// watch-story.js has a short one on another page: the stops a story or a chapter is about, `alone`
// in a box of their own. It goes by itself from story to story, and says when it has `ended`.
//
// inside.js has another `world` to walk in: rooms instead of a road (docs/claude/go-inside.md). It draws
// what is seen from where the reader stands, and everything else here is the same.

import { PACE, bend, blend, chance, css, landBetween, lightOn, rise, sizeAt, skyBetween, skyInto, smooth, standing, underWords } from './walk-world.js';
import { FAR_OFF, GROWS } from './walk-scenery.js';
import { teller } from './walk-tale.js';

/** As far ahead as anything is seen, in stops. */
const SIGHT = 8;
const REST_AFTER = 4500;
const WHITE = [255, 250, 240];
const SAND = [206, 178, 120];
const SEA = [31, 116, 132];
const NIGHT = [52, 72, 148];

const still = matchMedia('(prefers-reduced-motion: reduce)');
const header = () => document.querySelector('.site-header')?.offsetHeight ?? 0;
/** A reader who wants no movement. */
export const isStill = () => still.matches || document.documentElement.dataset.motion === 'off';
/** The picture and the words have room: not on a page made four times larger. */
export const hasRoom = (over = header()) => innerHeight - over > (innerWidth > 620 ? 250 : 370);
/** Is there a road? */
export const isRoad = (over) => !isStill() && hasRoom(over);
const whole = document.querySelector('[data-walk]');
if (whole) start(whole);

export function start(walk, { alone = false, quiet = false, ended, world } = {}) {
  /** What is scrolled: the page, or the box a walk alone stands in. */
  const page = alone ? walk.parentElement : document.scrollingElement;
  /** Everything that listens, so that a walk alone can be put away. */
  const life = new AbortController();
  const on = (where, what, then, how) => where.addEventListener(what, then, { ...how, signal: life.signal });
  const stage = walk.querySelector('.walk-stage');
  const [skyCanvas, landCanvas, airCanvas] = stage.querySelectorAll('canvas');
  const [skyInk, land, air] = [skyCanvas, landCanvas, airCanvas].map((c) => c.getContext('2d'));
  const yearBox = stage.querySelector('.walk-year');
  const opening = stage.querySelector('.walk-start');
  const stops = [...stage.querySelectorAll('.walk-stop')].map((el, i) => ({
    el, i,
    art: el.querySelector('.walk-art'),
    words: el.querySelector('.walk-words'),
    read: el.querySelector('.walk-read'),
    sky: el.dataset.sky,
    land: el.dataset.land,
    year: el.dataset.year === undefined ? null : Number(el.dataset.year),
    hour: Number(el.dataset.hour ?? 0),
    says: el.dataset.says ?? '',
    also: new Set((el.dataset.also ?? '').split(' ').filter(Boolean)),
    gate: el.classList.contains('is-gate'),
    bare: !el.querySelector('.walk-art > :not(.is-shown)'),
    side: el.classList.contains('is-gate') ? 0 : el.classList.contains('is-left') ? -1 : 1,
  }));
  const last = stops.length - 1;

  let W = 0, H = 0, middle = 0, horizon = 0, foot = 0, unit = 0, artWidth = 0, aside = 0, ground = 0, low = false;
  /** The picture over the words, and the picture of a story, which has no words. */
  let walked = [], told = [];
  let camera = 0, target = 0, time = 0, before = 0, moved = -1e9, frame = 0, here = -1, greeted = -1;
  let road = false;
  stops[0].el.classList.remove('is-here');
  /** The stops that unfold into a story. */
  const tales = teller(stage, stops, { wake: () => wake(), say: (words) => (said.textContent = words), from: () => page.scrollTop, wait: alone ? 0.1 : 2, quiet });

  /** The road, or the list it is made from. */
  function choose() {
    const room = alone || isRoad();
    // The page is a road from the first paint, before anyone knows whether there is room for one.
    walk.classList.toggle('is-walking', room);
    if (road === room) return;
    road = room;
    cancelAnimationFrame(frame);
    frame = 0;
    if (!road) tales.close();
    for (const s of stops) {
      s.shown = false;
      s.art.removeAttribute('style');
      // What is nearer stands in front.
      if (road) Object.assign(s.art.style, { visibility: 'hidden', zIndex: stops.length - s.i });
    }
  }

  // ── The size of everything ──

  /**
   * On the road the book came one verse is in the sky, as it was written then (book-road.css). It ends at `low`, over the
   * heads of those in the picture: the year gives way first, then the letters are smaller, and at last there are two lines.
   */
  const threads = stops.map(({ el }) => el.querySelector('.walk-thread'));
  function fitThreads(low) {
    const over = (thread) => thread && thread.offsetTop + thread.offsetHeight > low;
    walk.classList.remove('is-tight');
    for (const thread of threads) {
      thread?.classList.remove('is-brief');
      thread?.style.removeProperty('--letters');
    }
    walk.classList.toggle('is-tight', threads.some(over));
    for (const thread of threads) {
      for (let size = 0.94; over(thread) && size > 0.7; size -= 0.06) thread.style.setProperty('--letters', size.toFixed(2));
      thread?.classList.toggle('is-brief', over(thread));
    }
  }

  function measure() {
    W = stage.clientWidth;
    H = stage.clientHeight;
    // What a phone's browser may have its own bar over: nothing to read or press stands there.
    const bar = parseFloat(getComputedStyle(stage.querySelector('.walk-ground')).paddingBottom) || 0;
    // A phone on its side has the words beside the road, every other screen below it.
    low = W > 620 && H - bar < 440;
    walk.classList.toggle('is-low', low);
    for (const s of stops) s.words.classList.remove('is-long');
    const heights = stops.map((s) => s.words.offsetHeight);
    const room = low ? H - bar - 118 : Math.max((H - bar) * 0.62, H - bar - 330) + bar;
    const most = Math.min(Math.max(...heights), Math.round(room));
    stops.forEach((s, i) => s.words.classList.toggle('is-long', heights[i] > most + 1));
    ground = low ? 0 : most;
    stage.style.setProperty('--ground', `${ground}px`);
    const wide = low ? W * 0.53 : W;
    middle = W - wide / 2;
    foot = low ? H - bar - 16 : H - ground + 6;
    horizon = Math.round(foot * (W < 700 ? 0.47 : 0.5));
    // Large words on a small screen leave a low sky: the mountains would stand in front of the
    // year. It is above the title too.
    walk.classList.remove('is-crowded');
    const year = yearBox && getComputedStyle(yearBox);
    if (year) walk.classList.toggle('is-crowded', !low && !dial && !world && parseFloat(year.paddingTop) + parseFloat(year.fontSize) * 0.75 > horizon);
    unit = Math.min(Math.max(wide * 0.44, 165), foot * 0.72);
    artWidth = Math.min(wide * 0.6, foot * 0.62, 400);
    fitThreads(foot - artWidth * 0.64);
    aside = Math.min(wide * 0.185, 300);
    stage.style.setProperty('--art', `${artWidth}px`);
    stage.style.setProperty('--gate', `${Math.min(wide * 1.16, foot * 1.18)}px`);
    walked = [middle, foot, horizon, ground];
    // A psalm has its words under the picture, and beside it on a phone on its side.
    const words = Math.max(...stops.map((s) => s.read?.offsetHeight ?? 0));
    const beside = low && words > 0;
    const shown = beside ? wide : W;
    const floor = H - bar - (beside ? 14 : low ? 58 : 76 + words);
    told = [W - shown / 2, floor, Math.round(floor * (W < 700 ? 0.37 : 0.46)), beside ? 0 : bar + 92 + words];
    tales.fit({ foot: floor, wide: shown });
    frameIt();
    world?.fit({ W, H, middle, wide, foot });
    for (const [canvas, most] of world ? [[landCanvas, 2]] : [[skyCanvas, 1.5], [landCanvas, 2], [airCanvas, 1.5]]) {
      const sharp = Math.max(0.6, Math.min(devicePixelRatio || 1, most, Math.sqrt(3.6e6 / (W * H))) * fine);
      canvas.width = Math.round(W * sharp);
      canvas.height = Math.round(H * sharp);
      canvas.getContext('2d').setTransform(sharp, 0, 0, sharp, 0, 0);
    }
  }

  /** A story takes the whole screen as it unfolds, and gives it back. */
  function frameIt() {
    [middle, foot, horizon, ground] = walked.map((v, i) => v + (told[i] - v) * tales.open);
  }

  // ── Where the reader stands ──

  const from = () => (alone ? 0 : walk.getBoundingClientRect().top + scrollY - header());
  const placeOf = (stop) => from() + stop * PACE;
  function look() {
    if (!road) return;
    tales.scrolled();
    target = standing(Math.min(Math.max((page.scrollTop - from()) / PACE, 0), last));
    if (Math.abs(target - camera) > 6) camera = target + (target > camera ? -1.2 : 1.2);
    wake();
  }
  function wake() {
    if (!road) return;
    moved = performance.now();
    if (!frame) {
      before = moved;
      frame = requestAnimationFrame(step);
    }
  }
  function step(t) {
    const since = (t - before) / 1000;
    const dt = Math.min(since, 0.05);
    slow = dt > 0.026 ? slow + 1 : Math.max(0, slow - 2);
    if (slow > 22 && fine > 0.5) {
      slow = 0;
      fine *= 0.75;
      measure();
    }
    before = t;
    camera += (target - camera) * (1 - Math.exp(-dt * 9));
    if (Math.abs(target - camera) < 0.0006) camera = target;
    // The drawing the reader has come to moves, once. Only that one is an `.art`: a browser works out
    // everything live.css says of one each time it is moved along the road.
    if (camera === target && camera === here && greeted !== here) {
      greeted = here;
      stops[here].art.classList.add('art');
    }
    // «Quiet! Be still!»: the storm lies down when the reader has come to it.
    if (calms >= 0 && Math.abs(camera - calms) < 0.02 && t - arrived > 900) calm = Math.min(1, calm + dt * 0.6);
    // The air, the water and the stars slow down before they rest.
    const told = tales.step(Math.min(since, 0.12), here, camera === target);
    if (!quiet) time += dt * (tales.running ? 1 : 1 - smooth((t - moved - REST_AFTER + 1400) / 1400));
    draw();
    frame = told || camera !== target || t - moved < REST_AFTER ? requestAnimationFrame(step) : 0;
  }

  // ── The land, made ready as it is reached ──

  const ridges = new Map();
  /** Half a stop between each ridge. */
  function ridge(n) {
    let r = ridges.get(n);
    if (r) return r;
    const z = n / 2;
    const at = Math.min(Math.max(Math.floor(z), 0), last);
    const next = Math.min(at + 1, last);
    r = { z, ...landBetween(stops[at].land, stops[next].land, smooth((z - at - 0.2) / 0.6)) };
    r.split = stops.some((s) => s.also.has('split') && z > s.i - 0.8 && z < s.i + 0.75);
    if (r.split) Object.assign(r, { kind: 'split', high: 0, many: 0 });
    r.tint = (chance(n, 5) - 0.5) * 0.09;
    r.things = [];
    const n2 = Math.round(r.many * 13);
    for (let i = 0; i < n2; i++) {
      const side = chance(n, i * 3 + 1) < 0.5 ? -1 : 1;
      const grows = GROWS[r.grows[Math.floor(chance(n, i * 3 + 2) * r.grows.length)]];
      if (grows) r.things.push({ x: side * (0.95 + 6.5 * chance(n, i * 3 + 3) ** 1.5), grows, size: grows.size * (0.75 + 0.55 * chance(n, i + 40)) });
    }
    r.things.sort((a, b) => Math.abs(b.x) - Math.abs(a.x));
    ridges.set(n, r);
    return r;
  }
  /** What stands far off, each beside the stop that names it. */
  const farOff = stops.flatMap((s) => [...s.also].filter((name) => FAR_OFF[name.replace(/[<>]/, '')]).map((name) => {
    const left = name.endsWith('<') || (!name.endsWith('>') && s.side > 0);
    const it = FAR_OFF[name.replace(/[<>]/, '')];
    return { ...it, z: s.i + 1.9, x: it.reach ? (left ? -1 : 1) * (1.05 + it.reach * it.size) : 0, stop: s };
  }));

  const calms = stops.findIndex((s) => s.also.has('calms'));
  let calm = 0;
  let arrived = 0;
  // A slow device draws with fewer points rather than fewer times a second.
  let fine = 1;
  let slow = 0;

  /** How far a stop is from the road: those ahead stand farther out, so that the nearest does not hide them. */
  const beside = (s, ahead) => (s.side * aside * (1 + (W < 700 ? 0.95 : 0.3) * smooth(ahead))) / unit;
  const across = (x, z, size) => middle + (x + bend(z) - bend(camera)) * size * unit;
  const down = (size) => horizon + (foot - horizon) * size;

  /** While the world is being made nothing is seen before it is there. */
  const begins = stops[0].el.id === 'creation';
  const made = (i) => (!begins ? 1 : i <= 7 ? smooth((camera - i + 0.8) / 0.45) : smooth((camera - 6.1) / 0.7));
  /** How much of something is in the air here, when a stop says it. */
  function much(name) {
    const at = Math.min(Math.floor(camera), last);
    const t = camera - at;
    const has = (i) => (stops[Math.min(i, last)].also.has(name) ? 1 : 0) * (name === 'rain' && i === calms ? 1 - calm : 1);
    const own = has(at) * (1 - smooth(t * 1.25)) + has(at + 1) * smooth((t - 0.2) * 1.25);
    const { open } = tales;
    return open ? own * (1 - open) + (tales.now.air[name] ?? 0) * open : own;
  }

  // ── Drawing ──

  function shapes(ink, parts, tones, x, y, size) {
    ink.save();
    ink.translate(x, y);
    ink.scale(size, size);
    for (const [tone, path] of parts) {
      ink.fillStyle = tones[tone];
      ink.fill(path);
    }
    ink.restore();
  }

  function draw() {
    if (world) {
      world.draw(land, camera, time);
      standOn(world.under);
      if (Math.round(camera) !== here) arrive(Math.round(camera));
      return begin();
    }
    const stood = camera;
    frameIt();
    // Few stop right at a stop: a story takes the reader the last bit, a little along the road, and
    // back again when it folds. It brings its own weather.
    camera += tales.open * (tales.stop - camera + tales.now.world.lean);
    const at = Math.min(Math.floor(camera), last);
    const next = Math.min(at + 1, last);
    const t = smooth((camera - at - 0.08) / 0.84);
    let sky = skyBetween(stops[at].sky, stops[next].sky, t);
    if (calm > 0 && calms >= at && calms <= next) {
      const still = (i) => (i === calms ? 'thirdday' : stops[i].sky);
      sky = skyInto(sky, skyBetween(still(at), still(next), t), calm);
    }
    if (tales.open) sky = skyInto(sky, tales.now.sky, tales.open);
    drawSky(sky);
    tales.place({ camera, across, down });
    drawLand(sky, at, next);
    placeStops(much('drowned'), much('alone'));
    drawAir(sky);
    camera = stood;
    const nearest = Math.round(camera);
    if (nearest !== here) arrive(nearest);
    if (!yearBox) return;
    if (dial) drawHour(at, next);
    else drawYear(sky, at, next);
    begin();
  }

  /** The title is there where the reader begins, and goes as the road does on. */
  function begin() {
    const left = smooth(camera / 0.55);
    opening.style.opacity = 1 - left;
    opening.style.transform = `translateY(${-40 * left}px)`;
    opening.style.visibility = left < 1 ? 'visible' : 'hidden';
  }

  const cloud = new Path2D('M-1 0 Q-1.12 -.3 -.78 -.36 Q-.72 -.72 -.34 -.66 Q-.1 -1.02 .24 -.72 Q.6 -.8 .66 -.42 Q1.06 -.38 1 0z');
  const crescent = new Path2D('M.3 -.95 A1 1 0 1 0 .95 .3 A.82 .82 0 1 1 .3 -.95z');
  /** What is darker on a full moon. */
  const seas = new Path2D('M-.62 -.3 A.3 .26 0 1 1 -.02 -.34 A.3 .26 0 1 1 -.62 -.3z M.16 .1 A.26 .22 0 1 1 .68 .1 A.26 .22 0 1 1 .16 .1z M-.44 .42 A.2 .15 0 1 1 -.04 .42 A.2 .15 0 1 1 -.44 .42z');

  function drawSky(sky) {
    const ink = skyInk;
    const g = ink.createLinearGradient(0, 0, 0, horizon + 26);
    sky.sky.forEach((c, i) => g.addColorStop([0, 0.52, 1][i], css(c)));
    ink.fillStyle = g;
    ink.fillRect(0, 0, W, foot);
    const small = Math.min(W, horizon * 2.2);

    if (sky.stars > 0.02) {
      const n = Math.round(95 * sky.stars * Math.min(1.5, W / 700 + 0.4));
      for (let i = 0; i < n; i++) {
        const twinkle = 0.55 + 0.45 * Math.sin(time * 1.7 + i * 2.4);
        const size = 0.7 + 1.3 * chance(i, 3) ** 3;
        ink.fillStyle = css(i % 6 ? WHITE : [255, 214, 130], Math.min(1, sky.stars) * twinkle * (1 - 0.6 * chance(i, 2)));
        const x = (chance(i, 1) * W * 1.1 - camera * 5 * (0.5 + chance(i, 4))) % (W * 1.1);
        ink.beginPath();
        ink.arc(x < 0 ? x + W * 1.1 : x, chance(i, 2) ** 1.2 * horizon * 0.96, size, 0, 7);
        ink.fill();
      }
    }

    const sun = sky.sun;
    const [sx, sy] = sun ? [middle + sun.x * W * 0.9, sun.y * horizon] : [middle + (bend(camera + 3) - bend(camera)) * unit * 0.2, horizon];
    if (sky.rays > 0.02) {
      const far = Math.hypot(W, H) * 0.75;
      ink.save();
      ink.translate(sx, sy);
      ink.rotate(time * 0.02 + camera * 0.05);
      ink.fillStyle = css([255, 252, 232], 0.2 * sky.rays);
      for (let i = 0; i < 14; i++) {
        ink.rotate((Math.PI * 2) / 14);
        ink.beginPath();
        ink.moveTo(0, 0);
        ink.lineTo(far, -far * (i % 2 ? 0.05 : 0.09));
        ink.lineTo(far, far * (i % 2 ? 0.05 : 0.09));
        ink.fill();
      }
      ink.restore();
      const glow = ink.createRadialGradient(sx, sy, 0, sx, sy, small * 0.62);
      glow.addColorStop(0, css([255, 253, 238], 0.95 * sky.rays));
      glow.addColorStop(1, css([255, 250, 225], 0));
      ink.fillStyle = glow;
      ink.fillRect(0, 0, W, horizon + 40);
    }
    if (sun && sun.seen > 0.01) {
      const r = small * 0.062 * sun.size;
      const warm = blend([255, 246, 212], [255, 210, 128], smooth((sun.y - 0.45) / 0.5));
      for (const [wide, alpha] of [[2.5, 0.12], [1.7, 0.2], [1, 1]]) {
        ink.fillStyle = css(warm, alpha * sun.seen);
        ink.beginPath();
        ink.arc(sx, sy, r * wide, 0, 7);
        ink.fill();
      }
    }
    if (sky.moon && sky.moon.seen > 0.01) {
      const [mx, my, r] = [middle + sky.moon.x * W * 0.9, sky.moon.y * horizon, small * 0.05 * sky.moon.size];
      ink.fillStyle = css([240, 238, 220], 0.1 * sky.moon.seen);
      ink.beginPath();
      ink.arc(mx, my, r * 2.1, 0, 7);
      ink.fill();
      ink.save();
      ink.translate(mx, my);
      ink.scale(r, r);
      ink.fillStyle = css([250, 244, 220], sky.moon.seen);
      if (sky.full > 0.5) {
        ink.beginPath();
        ink.arc(0, 0, 1, 0, 7);
        ink.fill();
        ink.fillStyle = css([222, 212, 184], 0.6 * sky.moon.seen);
        ink.fill(seas);
      } else ink.fill(crescent);
      ink.restore();
    }
    if (sky.dark > 0.01) {
      const [x, r, y] = [middle - Math.min(W * 0.2, 290), small * 0.075, horizon * 0.34];
      for (const [wide, color, alpha] of [[2.1, [200, 110, 80], 0.13], [1.22, [240, 170, 110], 0.75], [1.1, [8, 7, 12], 1]]) {
        ink.fillStyle = css(color, alpha * sky.dark);
        ink.beginPath();
        ink.arc(x, y, r * wide, 0, 7);
        ink.fill();
      }
    }

    const bow = much('rainbow');
    if (bow > 0.01) {
      const r = Math.max(W * 0.36, horizon * 0.8);
      ink.lineWidth = r * 0.045;
      [[232, 112, 90], [240, 170, 84], [248, 214, 118], [126, 186, 140], [92, 148, 186]].forEach((c, i) => {
        ink.strokeStyle = css(c, 0.82 * bow);
        ink.beginPath();
        ink.arc(middle, horizon * 0.14 + r, r * (1 - i * 0.045), Math.PI, Math.PI * (1 + smooth(bow)));
        ink.stroke();
      });
    }
    const star = much('star');
    if (star > 0.01) {
      const [x, y, r] = [middle - Math.min(W * 0.2, 290), horizon * 0.34, small * 0.05];
      const glow = ink.createRadialGradient(x, y, 0, x, y, r * 5);
      glow.addColorStop(0, css([255, 240, 200], 0.7 * star));
      glow.addColorStop(1, css([255, 240, 200], 0));
      ink.fillStyle = glow;
      ink.fillRect(x - r * 5, y - r * 5, r * 10, r * 10);
      ink.fillStyle = css([255, 246, 220], star);
      ink.beginPath();
      for (let i = 0; i < 16; i++) {
        const long = [2.1, 0.2, 0.8, 0.2][i % 4] * r * (i === 8 ? 2 : 1) * (1 + 0.05 * Math.sin(time * 2));
        const a = (i * Math.PI) / 8 - Math.PI / 2;
        ink.lineTo(x + Math.cos(a) * long, y + Math.sin(a) * long);
      }
      ink.fill();
    }

    for (let i = 0; i < 7; i++) {
      const seen = Math.min(1, Math.max(0, sky.clouds * 5 - i));
      if (seen <= 0) continue;
      const deep = 0.4 + 0.6 * chance(i, 11);
      const size = small * (0.09 + 0.1 * chance(i, 12)) * (0.6 + deep * 0.7);
      const span = W + size * 4;
      const x = ((((chance(i, 13) * span + time * 5 * deep - camera * 26 * deep) % span) + span) % span) - size * 2;
      const dark = smooth(sky.clouds - 0.8);
      ink.save();
      ink.translate(x, horizon * (0.14 + 0.66 * chance(i, 14)));
      ink.scale(size, size * 0.62);
      ink.fillStyle = css(blend(blend(sky.sky[1], WHITE, 0.62), blend(sky.sky[0], sky.sky[1], 0.4), dark), 0.82 * seen);
      ink.fill(cloud);
      ink.restore();
    }
  }

  function drawLand(sky, at, next) {
    const ink = land;
    ink.clearRect(0, 0, W, H);
    const haze = blend(sky.sky[2], sky.sky[1], 0.12);
    const lit = (c, ahead, more = 0, light = sky.light) => {
      const far = 1 - Math.exp(-Math.max(ahead, 0) * 0.3);
      const out = blend(lightOn(c, light, sky.sky[1]), haze, far * 0.82);
      return more ? blend(out, more > 0 ? [255, 250, 235] : [8, 8, 14], Math.abs(more) * (more > 0 ? Math.min(1, light) : 1)) : out;
    };
    const deep = much('drowned');
    // The story there opens the sea itself, and closes it.
    const parted = splits ? smooth((camera - splits.i + 0.95) / 0.75) * (1 - tales.open * (1 - tales.now.world.parted)) : 0;
    const water = landBetween(stops[at].land, stops[next].land, camera - at);
    const stair = much('stair');
    if (stair > 0.01) {
      // Steps of light from the ground to the stars, narrower the higher they are.
      const x0 = middle - W * 0.2;
      const steps = 15;
      for (let i = 0; i < steps; i++) {
        const up = i / steps;
        const high = (horizon * 1.08) / steps;
        const wide = Math.min(W, horizon * 2.2) * (0.3 - 0.21 * up);
        ink.fillStyle = css([255, 240, 196], stair * (0.5 + 0.4 * up) * (0.85 + 0.15 * Math.sin(time * 1.6 - i * 0.7)));
        ink.fillRect(x0 - wide / 2 + W * 0.06 * up, horizon + 6 - high * (i + 1), wide, high * 0.72);
      }
    }
    const nearest = Math.ceil((camera - 0.5) * 2);
    // In the tomb nothing is seen but what is near.
    const inside = much('inside');
    const farthest = Math.floor((camera + SIGHT) * 2);
    let under = null;

    for (let n = farthest; n >= nearest; n--) {
      // Under the deep every ridge is water, and the land comes up out of it: the third day, and after the flood.
      let own = ridge(n);
      // The sea of the story is wider than the road needs it to be.
      const wider = splits && here === splits.i && !own.split && own.z > splits.i && own.z < splits.i + 2.6 ? tales.open : 0;
      if (own.split || wider) {
        // The sea lies there until the reader comes to it, and then it opens.
        const floor = blend(SEA, SAND, smooth((parted - 0.3) / 0.35));
        const [near, far] = wider ? [blend(own.near, floor, wider), blend(own.far, floor, wider)] : [floor, floor];
        own = { ...own, split: true, kind: parted > 0.4 ? 'split' : 'sea', near, far, road: parted > 0.4 ? SAND : [214, 240, 234] };
      }
      // Where a story is told the ground is a floor of its own, and what grows there lies down. Some have it all the way out, as one at sea.
      const told = own.z > here - 0.7 ? tales.open * (own.z < here + 2.2 ? 1 : tales.now.world.bare) : 0;
      const floor = 1 - told;
      if (told) {
        const dim = (c) => blend(c, NIGHT, tales.now.night * 0.85);
        const bed = own.split ? own : water;
        own = { ...own, near: blend(dim(bed.near), own.near, floor), far: blend(dim(bed.far), own.far, floor), road: blend(dim(bed.road), own.road, floor), sinks: bed.kind === 'sea' ? told : 0 };
      }
      const r = deep > 0.02 && !own.split ? { ...own, kind: deep > 0.6 ? 'sea' : own.kind, high: own.high * (1 - deep), near: blend(own.near, water.near, deep), far: blend(own.far, water.far, deep), road: blend(own.road, water.road, deep) } : own;
      const ahead = r.z - camera;
      if (inside > 0.01 && ahead < 1.3 && ahead >= 0.8) {
        ink.fillStyle = css([8, 7, 12], inside);
        ink.fillRect(0, 0, W, H);
      }
      const size = sizeAt(ahead);
      const y = down(size);
      const nextY = n === nearest ? H : down(sizeAt(ahead - 0.5));
      const c = blend(r.near, r.far, smooth(ahead / SIGHT));
      const base = lit(c, ahead, r.tint);

      // What stands far off is behind this ridge.
      for (const f of farOff) if (f.z >= r.z && f.z < r.z + 0.5) drawFar(ink, f, lit, sky, made(f.stop.i) * (1 - deep) * (1 - tales.open * (1 - tales.now.world.far)));

      const top = new Path2D();
      const wide = Math.max(7, Math.min(16, W / 90));
      const [mx] = [across(0, r.z, size)];
      const heightAt = (px) => {
        const x = (px - mx) / (size * unit);
        const live = r.kind === 'sea' ? 0.012 * Math.sin(x * 7 + r.z * 11 + time * 1.6) : 0;
        return (rise(r.kind, r.high, x, r.z) * floor + live) * size * unit;
      };
      for (let px = -4; px <= W + wide; px += wide) top.lineTo(px, y - heightAt(px));
      const body = new Path2D(top);
      body.lineTo(W + wide, Math.max(nextY, y) + 30 * size);
      body.lineTo(-4, Math.max(nextY, y) + 30 * size);
      if (ahead < 3.4 && r.kind !== 'sea') {
        ink.save();
        ink.translate(0, -5 * size);
        ink.fillStyle = css([12, 10, 18], 0.06);
        ink.fill(body);
        ink.restore();
      }
      ink.fillStyle = css(base);
      ink.fill(body);
      ink.lineWidth = Math.max(0.6, 1.5 * size);
      ink.strokeStyle = css(lit(c, ahead, 0.34), 0.5);
      ink.stroke(top);
      if (r.split && parted > 0.05) drawWalls(ink, r.z, lit, sky.light, parted * (wider || 1));

      if (forks) drawFork(ink, r, ahead, lit, floor);
      drawRoad(ink, r, ahead, nextY, lit, c);

      const dark = css(lit(c, ahead, -0.34));
      const tones = { f: css(lit([88, 152, 92], ahead)), e: css(lit([140, 192, 122], ahead)), r: css(lit([158, 62, 44], ahead)), m: css(lit(c, ahead, -0.13)), d: dark, l: css(lit(c, ahead, 0.15)), g: css(sky.light < 0.75 ? [255, 209, 120] : lit([240, 190, 90], ahead)) };
      for (const it of r.things) {
        const px = across(it.x, r.z, size);
        const tall = it.size * size * unit * floor * (1 - smooth(deep * 1.6 + 0.6 * deep * chance(it.x, 9)));
        if (px < -tall || px > W + tall || tall < 2.5) continue;
        shapes(ink, it.grows.parts, tones, px, y - heightAt(px) + 1, tall);
      }
      under = r;
    }

    // The shadows the stops cast.
    for (const s of stops) {
      const ahead = s.i - camera;
      if (s.gate || s.bare || s.land === 'sea' || s.land === 'deep' || ahead < -0.4 || ahead > 5 || made(s.i) < 0.5) continue;
      const size = sizeAt(ahead);
      ink.fillStyle = css([10, 8, 16], 0.2 * Math.min(1, sky.light + 0.3) * smooth((5 - ahead) / 2) * (1 - tales.away));
      ink.beginPath();
      ink.ellipse(across(beside(s, ahead), s.i, size), down(size) + 1, artWidth * 0.4 * size, artWidth * 0.045 * size, 0, 0, 7);
      ink.fill();
    }
    tales.shadows(ink, sky.light);

    standOn(lit(under.near, 0));
  }

  /** The ground nearest the reader is what the words stand on. */
  function standOn(color) {
    const ink = land;
    const near = underWords(color);
    if (low) {
      const g = ink.createLinearGradient(W * 0.38, 0, W * 0.6, 0);
      g.addColorStop(0, css(near, 0.95 * (1 - tales.open)));
      g.addColorStop(1, css(near, 0));
      ink.fillStyle = g;
      ink.fillRect(0, 0, W * 0.6, H);
      if (!tales.open) return;
    }
    const g = ink.createLinearGradient(0, H - ground - 34, 0, H);
    g.addColorStop(0, css(near, 0));
    g.addColorStop(Math.min(0.9, 64 / (ground + 34)), css(near, 0.93));
    g.addColorStop(1, css(blend(near, [6, 7, 10], 0.35)));
    ink.fillStyle = g;
    ink.fillRect(0, H - ground - 34, W, ground + 34);
  }

  function drawRoad(ink, r, ahead, nextY, lit, c) {
    const steps = ahead < 1.6 ? 5 : 2;
    const half = 0.145;
    // The road goes under where a story is told at sea.
    const sinks = r.kind === 'sea' ? 1 : r.sinks ?? 0;
    const edge = [];
    for (let i = 0; i <= steps; i++) {
      const z = r.z - (0.5 * i) / steps;
      const size = sizeAt(z - camera);
      edge.push([across(0, z, size), half * size * unit, down(size)]);
    }
    if (sinks) {
      // On the water the road is light.
      for (let i = 0; i < 9; i++) {
        const z = r.z - 0.5 * chance(r.z, i + 60);
        const size = sizeAt(z - camera);
        const long = (0.05 + 0.13 * chance(r.z, i + 70)) * size * unit * (1 + 0.25 * Math.sin(time * 1.3 + i * 2));
        ink.fillStyle = css(lit(r.road, ahead * 0.5), 0.42 * sinks);
        ink.beginPath();
        ink.ellipse(across((chance(r.z, i + 80) - 0.5) * 0.5, z, size), down(size), long, Math.max(0.6, 2.2 * size), 0, 0, 7);
        ink.fill();
      }
      if (sinks === 1) return;
    }
    ink.globalAlpha = 1 - sinks;
    ink.beginPath();
    for (const [x, w, y] of edge) ink.lineTo(x - w, y);
    for (const [x, w, y] of edge.reverse()) ink.lineTo(x + w, y);
    ink.fillStyle = css(lit(r.road, ahead, r.split ? 0.1 : 0));
    ink.fill();
    // Small stones: they are what says that the ground is moving.
    for (let i = 0; i < 7; i++) {
      const z = r.z - 0.5 * chance(r.z, i + 20);
      const size = sizeAt(z - camera);
      if (size < 0.2) continue;
      ink.fillStyle = css(lit(blend(r.road, c, 0.55), ahead), 0.75);
      ink.beginPath();
      ink.ellipse(across((chance(r.z, i + 30) - 0.5) * half * 1.7, z, size), down(size), (3 + 5 * chance(r.z, i + 50)) * size, 1.7 * size, 0, 0, 7);
      ink.fill();
    }
    ink.globalAlpha = 1;
  }

  /** The kingdom is divided: a second road goes off to the left, and does not come back. */
  const forks = stops.find((s) => s.also.has('fork'));
  const splits = stops.find((s) => s.also.has('split'));
  function drawFork(ink, r, ahead, lit, floor) {
    if (r.z <= forks.i + 0.1 || r.z > forks.i + 7) return;
    const near = ridge(Math.round(r.z * 2) - 1);
    const at = (z, on) => {
      const far = Math.max(0, z - forks.i - 0.1);
      const x = -0.55 * far - 0.1 * far * far;
      const size = sizeAt(z - camera);
      return [across(x, z, size), 0.145 * size * unit, down(size) - rise(on.kind, on.high, x, on.z) * floor * size * unit];
    };
    const steps = 5;
    const left = [];
    const right = [];
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const [a, b] = [at(r.z - 0.5 * t, r), at(r.z - 0.5 * t, near)];
      const y = a[2] + (b[2] - a[2]) * t;
      left.push([a[0] - a[1], y]);
      right.unshift([a[0] + a[1], y]);
    }
    ink.beginPath();
    for (const [x, y] of [...left, ...right]) ink.lineTo(x, y);
    ink.fillStyle = css(lit(r.road, ahead));
    ink.fill();
  }

  function drawFar(ink, f, lit, sky, seen) {
    if (seen < 0.02) return;
    const ahead = f.z - camera;
    const size = sizeAt(ahead);
    const tall = f.size * size * unit;
    const c = blend(ridge(Math.round(f.z * 2)).near, ridge(Math.round(f.z * 2)).far, 0.35);
    const x = across(f.x, f.z, size);
    if (x < -tall * 2 || x > W + tall * 2) return;
    ink.globalAlpha = seen * smooth((SIGHT - ahead) / 2.5) * smooth((ahead - 0.1) * 2);
    shapes(ink, f.parts, {
      m: css(lit(c, ahead, 0.08)), l: css(lit(c, ahead, 0.3)), d: css(lit(c, ahead, -0.26)),
      g: css(sky.light < 0.75 ? [255, 209, 120] : lit([246, 200, 104], ahead)), w: css(lit([255, 253, 244], ahead)),
    }, x, down(size) + 6 * size, tall);
    ink.globalAlpha = 1;
  }

  const fish = new Path2D('M-1 0 Q-.3 -.5 .5 -.06 L1 -.36 V.36 L.5 .06 Q-.3 .5 -1 0z');
  /** The sea stands like a wall to the right and to the left: sheets of water, one behind the other. */
  function drawWalls(ink, from, lit, light, up) {
    const sheets = 4;
    // Beside those who are in the story they are high on a narrow screen too.
    const tall = 1 + tales.open * Math.max(0, (foot * 0.62) / unit - 1);
    for (let k = 0; k < sheets; k++) {
      const z = from - (0.5 * k) / sheets;
      const ahead = z - camera;
      if (ahead < -0.6) continue;
      const size = sizeAt(ahead);
      const s = size * unit;
      const y = down(size) + 6 * size;
      for (const side of [-1, 1]) {
        const seed = side * 13 + k;
        const high = (0.98 + 0.2 * chance(z, seed)) * s * up * tall;
        const edge = (t) => across(side * (0.66 + 0.035 * Math.sin(t * 8 + z * 11 + time * 0.8) - 0.09 * t * t), z, size);
        const out = side < 0 ? -20 : W + 20;
        const inner = edge(1);
        if ((side < 0 && inner < -30) || (side > 0 && inner > W + 30)) continue;
        const wet = (c, more = 0) => lit(c, ahead * 0.55, more, 0.35 + 0.65 * light);
        const water = new Path2D();
        water.moveTo(edge(0), y);
        for (let i = 1; i <= 8; i++) water.lineTo(edge(i / 8), y - (high * i) / 8);
        // The crests curl along the top.
        const curl = 0.17 * s;
        const foam = new Path2D();
        foam.moveTo(inner, y - high);
        for (let i = 0, x = inner; i < 60 && (side < 0 ? x > out : x < out); i++, x += side * curl) {
          const lift = curl * (0.75 + 0.4 * Math.sin(i * 2.3 + z * 5 + time * 0.9));
          for (const line of [water, foam]) line.quadraticCurveTo(x + side * curl * 0.5, y - high - lift, x + side * curl, y - high + curl * 0.12 * Math.sin(i + z * 3));
        }
        water.lineTo(out, y);
        const tint = (k % 2 ? 0.07 : -0.05) + (chance(z, seed + 5) - 0.5) * 0.06;
        const fall = ink.createLinearGradient(0, y - high, 0, y);
        fall.addColorStop(0, css(wet([92, 186, 192], tint)));
        fall.addColorStop(0.45, css(wet(SEA, tint)));
        fall.addColorStop(1, css(wet([16, 72, 92], tint)));
        ink.fillStyle = fall;
        ink.fill(water);
        ink.lineCap = 'round';
        ink.lineWidth = Math.max(0.8, 2.2 * size);
        ink.strokeStyle = css(wet([170, 228, 226]), 0.4);
        ink.beginPath();
        for (let i = 0; i < 5; i++) {
          const t = 0.14 + 0.17 * i + 0.05 * chance(z, seed + i);
          const long = (0.1 + 0.16 * chance(z, seed + i + 9)) * s;
          const x = edge(t) + side * (0.03 + 0.05 * chance(z, seed + i + 19)) * s;
          ink.moveTo(x, y - high * t);
          ink.quadraticCurveTo(x + (side * long) / 2, y - high * t - 0.035 * s, x + side * long, y - high * t);
        }
        ink.stroke();
        ink.lineWidth = Math.max(1.2, 6 * size);
        ink.strokeStyle = css(wet([232, 250, 246]), 0.95);
        ink.stroke(foam);
        // One fish where the sheet shows its edge, and a larger one farther in.
        for (const [far, big] of [[0.05, 0.05], [0.4 + 0.7 * chance(z, seed + 45), 0.1]]) {
          const long = (big + 0.02 * chance(z, seed + far)) * s * (chance(z, seed + 41 + big) < 0.5 ? -1 : 1);
          const t = 0.16 + 0.66 * chance(z, seed + 43 + big);
          ink.save();
          ink.translate(edge(t) + side * (far * s + 0.02 * s * Math.sin(time * 0.9 + k * 2)), y - t * high);
          ink.scale(long, Math.abs(long) * 0.85);
          ink.fillStyle = css(wet(chance(z, seed + 44 + big) < 0.4 ? [248, 204, 108] : [214, 242, 238]));
          ink.fill(fish);
          ink.restore();
        }
      }
    }
  }

  // ── The stops along the road ──

  function placeStops(deep, alone) {
    // A story folds the drawings down to the ground, and raises them again.
    const { away } = tales;
    for (const s of stops) {
      const ahead = s.i - camera;
      const seen = ahead > -0.98 && ahead < SIGHT - 0.6;
      if (!seen) {
        if (s.shown) {
          s.shown = false;
          s.art.style.visibility = 'hidden';
        }
        continue;
      }
      const size = sizeAt(ahead);
      const x = across(beside(s, ahead), s.i, size);
      const gone = s.gate ? smooth((-ahead - 0.42) / 0.45) : smooth((-ahead - 0.1) / 0.42);
      // A gate is there before it is light: what is behind it is not to be seen through it.
      const covered = Math.max(s.also.has('drowned') ? 0 : deep, alone) * (s.gate ? smooth((ahead - 0.62) * 6) : smooth((ahead - 0.3) * 4));
      const opacity = smooth((SIGHT - 0.6 - ahead) / 4.6) * (1 - gone) * made(s.i) * (1 - covered) * (away > 0.97 ? 0 : 1);
      // A browser keeps the picture of a drawing it is told will move, and it grows blurred. A new one is
      // asked for each time the drawing is a quarter larger, and when the reader stands still.
      const grade = camera === target ? 'still' : Math.round(Math.log(size) * 4.5);
      s.art.style.willChange = grade === s.grade && grade !== 'still' ? 'transform' : 'auto';
      s.grade = grade;
      s.art.style.transform = `translate(${x.toFixed(1)}px, ${down(size).toFixed(1)}px) scale(${size.toFixed(4)})${away ? ` perspective(${Math.round(foot * 3)}px) rotateX(${(away * 90).toFixed(1)}deg)` : ''}`;
      s.art.style.opacity = opacity.toFixed(3);
      if (!s.shown) {
        s.shown = true;
        s.art.style.visibility = 'visible';
      }
    }
  }

  const nowName = stage.querySelector('[data-walk-now]');
  const chooser = stage.querySelector('.walk-periods');
  const periods = [...stage.querySelectorAll('.walk-far > [data-period]')].map((line) => {
    const link = chooser.querySelector(`[data-period="${line.dataset.period}"]`);
    return { line, link, name: link.querySelector('[data-name]').textContent, from: stops.findIndex((s) => s.el.id === line.dataset.period) };
  });
  periods.forEach((p, i) => {
    p.to = periods[i + 1]?.from ?? stops.length;
    p.line.style.setProperty('--n', p.to - p.from);
  });
  /** Alone, and with several stories: the list of them. */
  const choices = [...stage.querySelectorAll('[data-walk-to]')];
  let nowIn = null;
  function arrive(i) {
    stops[here]?.el.classList.remove('is-here');
    here = i;
    arrived = performance.now();
    stops[i].el.classList.add('is-here');
    // The verse that comes along is as it was last written. A gate has a verse of its own.
    const written = stops[i].gate ? null : threads.slice(0, i + 1).findLast(Boolean);
    for (const thread of threads) thread?.classList.toggle('is-now', thread === written);
    for (const p of periods) {
      const done = Math.min(Math.max((i - p.from + 1) / (p.to - p.from), 0), 1);
      p.line.style.setProperty('--done', done);
      if (i >= p.from && i < p.to && nowIn !== p) {
        nowIn = p;
        nowName.textContent = p.name;
        for (const other of periods) other.link.toggleAttribute('aria-current', other === p);
        p.link.setAttribute('aria-current', 'true');
      }
    }
    for (const [n, choice] of choices.entries()) {
      if (n === i) choice.setAttribute('aria-current', 'true');
      else choice.removeAttribute('aria-current');
    }
    if (choices[i]) nowName.textContent = choices[i].textContent;
    // From story to story, until there are no more.
    if (alone) tales.will(i, () => (i < last ? goTo(i + 1, 2600) : ended?.()), true);
    else name(stops[i]);
  }

  // The address is that of the stop: coming back from a chapter leads to where the reader left the road.
  let naming = 0;
  function name({ i, el }) {
    clearTimeout(naming);
    naming = setTimeout(() => history.replaceState(history.state, '', i ? `#${el.id}` : location.pathname + location.search), 500);
  }

  // ── The year in the sky ──

  const [yearNumber, yearSays] = yearBox?.children ?? [];
  /** After the year 1000 nobody asks which side of Christ it is. */
  const sideOf = (year) => (year < 1000 ? yearBox.dataset[year < 0 ? 'before' : 'after'] : '');
  let shownYear = '';
  function drawYear(sky, at, next) {
    const [a, b] = [stops[at], stops[next]];
    const t = smooth((camera - at - 0.1) / 0.8);
    let number = '';
    let says = '';
    if (a.year !== null && b.year !== null) {
      const year = Math.round(a.year + (b.year - a.year) * t) || 1;
      number = String(Math.abs(year));
      says = sideOf(year);
    } else {
      const nearest = t < 0.5 ? a : b;
      if (nearest.year !== null) {
        number = String(Math.abs(nearest.year));
        says = sideOf(nearest.year);
      } else says = nearest.i ? nearest.says : '';
    }
    if (number + says !== shownYear) {
      shownYear = number + says;
      yearNumber.textContent = number;
      yearSays.textContent = says;
      yearBox.classList.toggle('is-words', !number);
    }
    // The medallion of a gate stands where the year is.
    const gate = Math.min(...[a, b].map((s) => (s.gate ? Math.abs(camera - s.i) : 1)));
    // In a story the sky is the story's.
    yearBox.style.opacity = smooth((gate - 0.5) / 0.35) * Math.max(0, 1 - tales.open * 1.8);
    // Light letters on a dark sky and dark ones on a light.
    const c = blend(sky.sky[0], sky.sky[1], 0.5);
    const bright = (c[0] * 0.299 + c[1] * 0.587 + c[2] * 0.114) / 255;
    yearBox.style.color = bright > 0.52 ? 'rgba(20,30,40,.62)' : `rgba(255,252,240,${(0.42 + 0.3 * bright).toFixed(2)})`;
  }

  // ── The hour, where the walk is a week ──

  const dial = yearBox?.querySelector('.walk-dial');
  const [sunThere, moonThere] = dial?.querySelectorAll('[data-sun], [data-moon]') ?? [];
  /**
   * The sun goes from the left to the right over the arc from six to six, and then the moon does. The marks are
   * the Bible's own: the twelve hours of the day, and the four watches of the night.
   */
  function drawHour(at, next) {
    const [a, b] = [stops[at], stops[next]];
    const hour = a.hour + (b.hour - a.hour) * smooth((camera - at - 0.1) / 0.8);
    const since = (((hour - 6) % 24) + 24) % 24;
    const day = since < 12;
    for (const [light, up] of [[sunThere, day], [moonThere, !day]]) {
      light.setAttribute('transform', `rotate(${((since % 12) * 15).toFixed(1)} 60 58)`);
      // It comes up behind the ground, and goes down behind it.
      light.style.opacity = up ? Math.min(1, 0.3 + (since % 12) * 1.4, 0.3 + (12 - (since % 12)) * 1.4) : 0;
    }
    dial.classList.toggle('is-night', !day);
    yearBox.style.opacity = smooth((camera - 0.3) / 0.5) * Math.max(0, 1 - tales.open * 1.8);
  }

  // ── What is in the air ──

  let airy = false;
  function drawAir(sky) {
    const kinds = ['rain', 'embers', 'manna', 'dust', 'petals', 'birds', 'flames', 'doves'].map((k) => [k, much(k)]).filter(([, n]) => n > 0.02);
    if (!kinds.length && !airy) return;
    air.clearRect(0, 0, W, H);
    airy = kinds.length > 0;
    for (const [kind, n] of kinds) IN_AIR[kind](air, n, sky);
  }
  const loop = (v, span) => ((v % span) + span) % span;
  const IN_AIR = {
    rain(ink, n) {
      ink.strokeStyle = css([210, 230, 236], 0.5 * n);
      ink.lineWidth = 1.3;
      ink.beginPath();
      const many = Math.round(W * 0.16);
      for (let i = 0; i < many; i++) {
        const speed = 620 + 380 * chance(i, 2);
        const y = loop(chance(i, 3) * foot + time * speed, foot + 60) - 40;
        const x = loop(chance(i, 1) * W - y * 0.16 - camera * 30, W + 40) - 20;
        ink.moveTo(x, y);
        ink.lineTo(x - 3.4, y + 21);
      }
      ink.stroke();
    },
    embers(ink, n) {
      for (let i = 0; i < 46; i++) {
        const y = foot - loop(chance(i, 1) * foot + time * (26 + 44 * chance(i, 2)), foot);
        const x = loop(chance(i, 3) * W + Math.sin(time + i) * 14 - camera * 60, W);
        ink.fillStyle = css(i % 3 ? [255, 164, 74] : [255, 224, 150], n * smooth(y / foot) * (0.35 + 0.65 * chance(i, 5)));
        ink.beginPath();
        ink.arc(x, y, 1 + 1.9 * chance(i, 4), 0, 7);
        ink.fill();
      }
    },
    manna(ink, n) {
      for (let i = 0; i < 70; i++) {
        const y = loop(chance(i, 1) * foot + time * (24 + 26 * chance(i, 2)), foot);
        const x = loop(chance(i, 3) * W + Math.sin(time * 0.7 + i) * 18 - camera * 60, W);
        ink.fillStyle = css(WHITE, 0.85 * n * smooth((foot - y) / 60));
        ink.beginPath();
        ink.arc(x, y, 1.2 + 2 * chance(i, 4), 0, 7);
        ink.fill();
      }
    },
    dust(ink, n, sky) {
      ink.fillStyle = css(blend(sky.sky[2], WHITE, 0.4), 0.28 * n);
      for (let i = 0; i < 16; i++) {
        const y = horizon + (foot - horizon) * chance(i, 1);
        const x = loop(chance(i, 3) * (W + 300) + time * (70 + 60 * chance(i, 2)) - camera * 120, W + 300) - 150;
        ink.beginPath();
        ink.ellipse(x, y, 50 + 70 * chance(i, 4), 1.4 + 2 * chance(i, 5), -0.02, 0, 7);
        ink.fill();
      }
    },
    petals(ink, n) {
      for (let i = 0; i < 34; i++) {
        const y = loop(chance(i, 1) * foot + time * (20 + 24 * chance(i, 2)), foot);
        const x = loop(chance(i, 3) * W + Math.sin(time * 0.9 + i) * 26 - camera * 70, W);
        ink.fillStyle = css(i % 3 ? [255, 250, 240] : [255, 214, 140], 0.85 * n * smooth((foot - y) / 60));
        ink.beginPath();
        ink.ellipse(x, y, 3.6, 2, Math.sin(time + i * 2), 0, 7);
        ink.fill();
      }
    },
    birds(ink, n, sky) {
      ink.strokeStyle = css(sky.light < 0.6 ? [220, 226, 240] : [30, 40, 50], 0.62 * n);
      ink.lineWidth = 1.8;
      ink.lineCap = 'round';
      for (let i = 0; i < 7; i++) {
        const size = 6 + 7 * chance(i, 1);
        const x = loop(chance(i, 2) * (W + 200) + time * 22 + camera * 90, W + 200) - 100;
        const y = horizon * (0.2 + 0.5 * chance(i, 3)) + Math.sin(time * 0.8 + i) * 6;
        const flap = Math.sin(time * 5 + i * 1.7) * size * 0.5;
        ink.beginPath();
        ink.moveTo(x - size, y - flap);
        ink.quadraticCurveTo(x - size * 0.4, y - size * 0.42 - flap * 0.4, x, y);
        ink.quadraticCurveTo(x + size * 0.4, y - size * 0.42 - flap * 0.4, x + size, y - flap);
        ink.stroke();
      }
    },
    doves(ink, n) {
      ink.fillStyle = css(WHITE, 0.92 * n);
      for (let i = 0; i < 4; i++) {
        const size = 9 + 8 * chance(i, 21);
        const x = loop(chance(i, 22) * (W + 200) - time * 26 + camera * 120, W + 200) - 100;
        const y = horizon * (0.24 + 0.46 * chance(i, 23)) + Math.sin(time + i) * 7;
        const flap = 0.55 + 0.45 * Math.sin(time * 5 + i * 2);
        ink.beginPath();
        ink.ellipse(x, y, size, size * 0.3, 0.12, 0, 7);
        ink.moveTo(x - size * 0.3, y);
        ink.quadraticCurveTo(x, y - size * 1.7 * flap, x + size * 0.9, y - size * 1.5 * flap);
        ink.quadraticCurveTo(x + size * 0.5, y - size * 0.4, x + size * 0.4, y);
        ink.fill();
      }
    },
    flames(ink, n) {
      for (let i = 0; i < 26; i++) {
        const y = loop(chance(i, 1) * foot * 0.8 + time * 20, foot * 0.8);
        const x = chance(i, 3) * W + Math.sin(time * 1.2 + i) * 6;
        const size = 6 + 9 * chance(i, 4);
        ink.fillStyle = css(i % 2 ? [255, 214, 120] : [255, 244, 214], 0.9 * n * smooth((foot * 0.8 - y) / 80) * smooth(y / 40));
        ink.beginPath();
        ink.moveTo(x, y - size);
        ink.quadraticCurveTo(x + size * 0.75, y - size * 0.1, x, y + size * 0.55);
        ink.quadraticCurveTo(x - size * 0.75, y - size * 0.1, x, y - size);
        ink.fill();
      }
    },
  };

  // ── Going on ──

  /** Walk to a stop: the page scrolls there at the speed of a walk. */
  let walking = 0;
  function goTo(i, ms) {
    const to = placeOf(Math.min(Math.max(i, 0), last));
    const begin = page.scrollTop;
    const long = ms ?? Math.min(2600, 700 + Math.abs(to - begin) * 0.9);
    if (Math.abs(to - begin) > PACE * 4) {
      page.scrollTo({ top: to, behavior: 'instant' });
      return Promise.resolve(true);
    }
    const id = ++walking;
    const t0 = performance.now();
    return new Promise((done) => {
      const go = (t) => {
        if (id !== walking) return done(false);
        const part = Math.min((t - t0) / long, 1);
        page.scrollTo({ top: begin + (to - begin) * part, behavior: 'instant' });
        if (part < 1) requestAnimationFrame(go);
        else done(true);
      };
      requestAnimationFrame(go);
    });
  }
  const stopWalking = () => {
    walking += 1;
    play(false);
  };
  /** The words are there already, but someone who does not see them does not know that they are new. */
  const said = walk.querySelector('[data-walk-says]');
  const tell = (there) => {
    if (there) said.textContent = [...stops[here].words.children].map((el) => el.textContent.trim()).filter(Boolean).join('. ');
  };

  // The walk by itself: the reader starts it, and anything the reader does ends it.
  const player = walk.querySelector('[data-walk-play]');
  let playing = false;
  let waiting = 0;
  const readingTime = (i) => 2600 + stops[i].words.textContent.trim().split(/\s+/).length * 230;
  const later = (ms) => (waiting = setTimeout(onward, ms));
  function play(on) {
    clearTimeout(waiting);
    if (playing === on) return;
    playing = on;
    player.setAttribute('aria-pressed', String(on));
    walk.classList.toggle('is-playing', on);
    if (on) onward();
  }
  async function onward() {
    if (!playing) return;
    if (here >= last) return play(false);
    if (!(await goTo(here + 1, 3000)) || !playing) return;
    tell(true);
    // A stop with a story is left when the story has been told.
    if (!tales.will(here, () => playing && later(1600))) later(readingTime(here));
  }

  const close = () => chooser?.removeAttribute('open');
  /** This press was to put the list away, and not for what is under it. */
  let forList = false;
  on(window, 'pointerdown', (e) => {
    forList = Boolean(chooser?.open) && !chooser.contains(e.target);
    if (forList) close();
  });
  chooser?.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape' || !chooser.open) return;
    // Only the list, and not the window it is in.
    e.preventDefault();
    close();
    chooser.querySelector('summary').focus();
  });
  // The story waits while the reader looks for another one.
  let waits = false;
  chooser?.addEventListener('toggle', () => {
    if (!alone || chooser.open === waits || (chooser.open && !tales.running)) return;
    waits = chooser.open;
    if (waits === tales.running) tales.press(here);
  });
  /** A press on something farther along the road goes to it; anywhere else in the picture, to the next stop. */
  function pressed(x, y) {
    if (tales.telling) {
      // In a story a press goes one picture on, and to the left one back.
      const box = stage.getBoundingClientRect();
      tales.go(x - box.left < W * 0.3 ? -1 : 1);
      return;
    }
    const hit = stops.filter((s) => s.shown && s.i > here && !s.bare).find((s) => {
      const box = s.art.getBoundingClientRect();
      return x > box.left && x < box.right && y > box.top && y < box.bottom && s.art.style.opacity > 0.3;
    });
    stopWalking();
    goTo(hit?.i ?? here + 1);
  }
  walk.addEventListener('click', (e) => {
    if (e.target.closest('.walk-periods a')) close();
    const button = e.target.closest('button');
    if (!button) {
      if (!forList && !e.target.closest('a, .walk-periods, .walk-words') && stage.contains(e.target) && !String(getSelection())) pressed(e.clientX, e.clientY);
      return;
    }
    const by = Number(button.dataset.walkBy);
    const to = button.dataset.walkTo && Number(button.dataset.walkTo);
    if (to !== undefined) {
      if (to !== here) {
        waits = false;
        tales.fold();
        goTo(to, 1400);
      }
      close();
      player.focus({ preventScroll: true });
      return;
    }
    if (button.matches('[data-walk-tell]')) {
      tales.press(here);
      player.focus({ preventScroll: true });
      return;
    }
    if (tales.telling) {
      if (button === player) tales.press(here);
      if (!by || tales.go(by)) return;
    }
    if (button === player) {
      // Alone it is the story that goes on, also where it was put away.
      if (alone) return tales.press(here);
      const on = !playing;
      walking += 1;
      play(on);
      return;
    }
    if (!by) return;
    stopWalking();
    goTo(here + by).then(tell);
  });
  for (const name of alone ? [] : ['wheel', 'touchstart', 'pointerdown']) {
    on(window, name, (e) => {
      if (name === 'wheel' || !e.target.closest?.('button')) stopWalking();
    }, { passive: true });
  }
  on(alone ? walk.closest('dialog') : window, 'keydown', (e) => {
    if (!road || e.altKey || e.ctrlKey || e.metaKey || (!alone && e.target.closest('input, textarea, select, [contenteditable], dialog'))) return;
    const by = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (by) {
      e.preventDefault();
      if (tales.go(by)) return;
      stopWalking();
      goTo(here + by).then(tell);
    } else if (e.key === 'Escape' && tales.telling && !alone) {
      stopWalking();
      tales.fold();
    } else if (/^(Arrow|Page|Home|End| )/.test(e.key) && !e.target.closest('button')) stopWalking();
  });
  // A link to a stop, from here or from another page.
  function byAddress() {
    const i = stops.findIndex((s) => s.el.id === decodeURIComponent(location.hash.slice(1)));
    if (i < 0 || !road || alone) return;
    stopWalking();
    scrollTo({ top: placeOf(i), behavior: 'instant' });
    camera = target = i;
    look();
  }
  /** The screen or the text has another size, or the reader another wish for movement: they stay at the same stop. */
  function fit() {
    // Not shown just now: it is measured when it is again.
    if (road && !stage.clientWidth) return;
    const [was, stood] = [road, here];
    choose();
    if (!road) {
      if (was && stood > 0) stops[stood].el.scrollIntoView({ behavior: 'instant' });
      return;
    }
    measure();
    if (stood >= 0 && Math.abs(page.scrollTop - placeOf(stood)) > PACE) page.scrollTo({ top: placeOf(stood), behavior: 'instant' });
    look();
  }
  stage.addEventListener('animationend', (e) => e.target.classList.remove('art'));
  const sizes = new ResizeObserver(fit);
  sizes.observe(stage);
  for (const el of [stops[0].words, ...stops.flatMap((s) => s.read ?? [])]) sizes.observe(el);
  document.fonts?.ready.then(fit);
  on(window, 'resize', () => road !== (alone || isRoad()) && fit());
  on(still, 'change', fit);
  on(alone ? page : window, 'scroll', look, { passive: true });
  on(window, 'hashchange', byAddress);
  fit();
  byAddress();
  // The browser goes to the address by itself when all is loaded, and does not know where on the road it is.
  on(window, 'load', byAddress);
  walk.classList.add('is-ready');
  // For the pictures and the tests.
  walk.walkTo = (i) => {
    page.scrollTo({ top: placeOf(i), behavior: 'instant' });
    camera = target = i;
    wake();
  };
  walk.tellAt = (id, second, how) => {
    const named = stops.findIndex(({ el }) => el.id === id);
    return tales.at(named < 0 ? stops.findIndex(({ el }) => el.dataset.tale?.includes(`/${id}.js`)) : named, second, how);
  };
  /** Put away, with all that listens and all that is drawn. */
  return () => {
    life.abort();
    sizes.disconnect();
    cancelAnimationFrame(frame);
    road = false;
  };
}
