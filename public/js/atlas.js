// The large map (#422, src/views/atlas.tsx): the reader moves it, zooms, turns
// places on and off, and presses one to see where it is named and how far it is
// to another. The coast is one path that is scaled; the names are laid out again
// for each view, the most named first, so there are always as many as have room.
import { el } from './dom.js';

const TAP = 7; // pixels a finger may move and still be a press
const NEAR = 24; // pixels from a point that count as on it
const WALK = 240; // the longest distance that is told in days on foot, in kilometres
const DAY = 30; // kilometres a day on foot
const SVG = 'http://www.w3.org/2000/svg';

const plain = (s) => s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
const svg = (tag, attrs) => { const node = document.createElementNS(SVG, tag); for (const [k, v] of Object.entries(attrs)) node.setAttribute(k, v); return node; };
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const between = (low, x, high) => Math.min(high, Math.max(low, x));

/** Kilometres between two [lon, lat] along the earth. */
export function distance([lon1, lat1], [lon2, lat2]) {
  const r = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * r) / 2) ** 2 + Math.cos(lat1 * r) * Math.cos(lat2 * r) * Math.sin(((lon2 - lon1) * r) / 2) ** 2;
  return 12742 * Math.asin(Math.sqrt(h));
}

/** «6:10.1,12.10;7:1.7» → [[6, [[10, 1], [12, 10]]], [7, [[1, 7]]]] */
export const readWhere = (where) => where.split(';').map((part) => {
  const [book, chapters] = part.split(':');
  return [Number(book), chapters.split(',').map((c) => c.split('.').map(Number))];
});

export function start(dialog) {
  const $ = (q) => dialog.querySelector(q);
  const { base, quiet, places: lines, books, texts } = JSON.parse($('[data-atlas-data]').textContent);
  const [LON, LAT, COS] = base.origin;
  const at = (lon, lat) => [(lon - LON) * COS * 100, (LAT - lat) * 100];
  const lang = document.documentElement.lang;
  const unit = (n, name, how = 'long') => new Intl.NumberFormat(lang, { style: 'unit', unit: name, unitDisplay: how, maximumFractionDigits: 0 }).format(n);
  const say = (key, with_) => texts[key].replace(/\{(\w+)\}/g, (_, k) => with_[k]);

  const places = lines.map(([id, name, lon, lat, sure, kind, where, english, also], rank) => ({ id, name, own: name, lon, lat, xy: at(lon, lat), sure, kind, where, english, also, rank, books: new Set(where.split(';').map((b) => parseInt(b, 10))) }));
  const byId = new Map(places.map((p) => [p.id, p]));

  // ── The drawing ──
  const field = $('[data-atlas-map]');
  const root = svg('svg', { class: 'map', 'aria-hidden': 'true' });
  const land = svg('g', {});
  const layers = Object.fromEntries(['wide', 'mid', 'near'].map((name) => {
    const { scale, land: l, rivers, lakes } = base[name];
    const g = svg('g', {});
    g.innerHTML = `<g transform="scale(${1 / scale})"><path d="${l}" class="map-land"/><path d="${rivers}" class="map-river"/><path d="${lakes}" class="map-lake"/></g>`;
    land.append(g);
    return [name, g];
  }));
  const over = svg('g', {});
  root.append(land, over);
  field.append(root);

  let W = 1, H = 1, text = 1;
  let view = { x: 0, y: 0, k: 1 }; // the middle, and map units to a pixel
  let here = { places: [], routes: [] };
  let mine = new Set();
  let shown = 'here';
  let kinds = new Set(['t', 'r', 'n', 'w']);
  let chosen = null;
  let from = null; // the place a distance is told from
  let picking = false;
  let onScreen = []; // what can be pressed, as it stands now
  const WORLD = [...at(-13, 50), ...at(60, 11)];

  const px = ([x, y]) => [(x - view.x) / view.k + W / 2, (y - view.y) / view.k + H / 2];
  const pen = document.createElement('canvas').getContext('2d');
  const widths = new Map();
  const widthOf = (name, size, cls) => {
    const key = `${cls}${size}${name}`;
    if (!widths.has(key)) {
      pen.font = `${cls === 'map-water' ? 'italic 400' : cls === 'map-place' ? 700 : 600} ${size}px ${getComputedStyle(field).getPropertyValue(cls === 'map-water' ? '--font-serif' : '--font-ui')}`;
      widths.set(key, pen.measureText(name).width + (cls === 'map-region' ? name.length * size * 0.14 : 0));
    }
    return widths.get(key);
  };

  const isShown = (p) => mine.has(p.id) || p === chosen || p === from || (shown !== 'here' && kinds.has(p.kind) && (shown === 'bible' || p.books.has(here.book)));

  function draw() {
    const { x, y, k } = view;
    const inside = (lon0, lat0, lon1, lat1) => { const [a, b] = at(lon0, lat0), [c, d] = at(lon1, lat1); return x - (W * k) / 2 > a && x + (W * k) / 2 < c && y - (H * k) / 2 > b && y + (H * k) / 2 < d; };
    const layer = inside(33.45, 34.55, 37.15, 29.05) ? 'near' : inside(10, 43.5, 40, 28) ? 'mid' : 'wide';
    for (const [name, g] of Object.entries(layers)) g.style.display = name === layer ? '' : 'none';
    land.setAttribute('transform', `translate(${W / 2 - x / k} ${H / 2 - y / k}) scale(${1 / k})`);

    // The scale, and who made the map, have the lower corner to themselves.
    const taken = [[W - 220 * text, H - 52 * text, W, H], [0, H - 24 * text, 160 * text, H]];
    const free = (r) => !taken.some((q) => q[0] < r[2] && r[0] < q[2] && q[1] < r[3] && r[1] < q[3]);
    onScreen = [];
    let lines = '', dots = '', names = '';

    for (const { points, bend, back } of here.routes) {
      const q = points.map((p) => px(at(...p)));
      let d = `M${q[0]}`;
      for (let i = 1; i < q.length; i++) {
        const [a, c] = [q[i - 1], q[i]], f = typeof bend === 'number' ? bend : (bend[i - 1] ?? 0.14);
        d += `Q${(a[0] + c[0]) / 2 + (c[1] - a[1]) * f} ${(a[1] + c[1]) / 2 - (c[0] - a[0]) * f} ${c}`;
      }
      lines += `<path d="${d}" class="map-route${back ? ' map-back' : ''}"/>`;
    }
    if (here.square) {
      const [a, b] = px(at(here.square[0], here.square[1])), [c, d] = px(at(here.square[2], here.square[3]));
      lines += `<rect x="${a}" y="${b}" width="${c - a}" height="${d - b}" rx="3" class="map-city"/>`;
    }
    if (from && chosen && from !== chosen) lines += `<path d="M${px(from.xy)}L${px(chosen.xy)}" class="atlas-line"/>`;

    /** The name where it has room, with `air` around it; the box it got, or nothing. */
    const write = (name, cls, size, sx, sy, gap, air, id, english) => {
      const l = widthOf(name, size, cls);
      const spots = gap
        ? [[sx + gap, sy + size * 0.36, 0], [sx - gap, sy + size * 0.36, 1], [sx, sy - gap - 2, 0.5], [sx, sy + gap + size * 0.8, 0.5]]
        : [[sx, sy, 0.5], [sx, sy - size * 1.2, 0.5], [sx, sy + size * 1.2, 0.5]];
      for (const [a, c, share] of spots) {
        const left = a - l * share, box = [left - air, c - size * 0.86 - air, left + l + air, c + size * 0.28 + air];
        if (!free(box)) continue;
        taken.push([left - 2, c - size * 0.86, left + l + 2, c + size * 0.28]);
        names += `<text x="${left.toFixed(1)}" y="${c.toFixed(1)}" font-size="${size}" class="${cls}"${english ? ' lang="en"' : ''}${id ? ` data-id="${id}"` : ''}>${esc(name)}</text>`;
        return taken.at(-1);
      }
    };

    const margin = 160;
    const seen = [];
    for (const p of places) {
      if (!isShown(p)) continue;
      const [sx, sy] = px(p.xy);
      if (sx < -margin || sy < -margin || sx > W + margin || sy > H + margin) continue;
      seen.push([p, sx, sy, p === chosen || p === from ? 0 : mine.has(p.id) ? 1 : 2]);
    }
    seen.sort((a, b) => a[3] - b[3] || a[0].rank - b[0].rank);
    for (const [p, sx, sy, order] of seen) if (order < 2 && 'tn'.includes(p.kind)) taken.push([sx - 5, sy - 5, sx + 5, sy + 5]);
    for (const [p, sx, sy, order] of seen) {
      const strong = order < 2;
      const spot = p.kind === 't' || p.kind === 'n' || p === chosen || p === from;
      // A point under a name, or on another point, waits until the reader is closer.
      if (spot && !strong && !free([sx - 4, sy - 4, sx + 4, sy + 4])) continue;
      const [cls, size, name] = p.kind === 'r' ? ['map-region', 10.5, p.name.toUpperCase()] : p.kind === 'w' ? ['map-water', 13, p.name] : ['map-place', strong ? 13.5 : 12, p.name];
      const box = write(name, cls, size * text, sx, sy, !spot ? 0 : p === chosen ? 12 : 8, strong ? 1 : 5, p.id, p.english);
      // After its own name, which stands closer to it than another may.
      if (spot && !strong) taken.push([sx - 4, sy - 4, sx + 4, sy + 4]);
      if (spot) dots += `<circle data-id="${p.id}" cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="${p === chosen ? 7 : strong ? 4.8 : box ? 3.6 : 2.4}" class="${p.sure ? 'map-dot' : 'map-unsure'}${strong ? '' : ' is-other'}${p === chosen ? ' is-chosen' : ''}"/>`;
      if (spot || box) onScreen.push({ p, sx, sy, box, spot });
    }
    // Names in a quiet voice, so that the reader sees where in the world this is.
    const said = new Set(seen.map(([p]) => plain(p.name)));
    for (const [name, lon, lat, span] of quiet.waters) {
      if (said.has(plain(name)) || W * k <= span * 22 || W * k >= span * 420) continue;
      if (write(name, 'map-water', 11.5 * text, ...px(at(lon, lat)), 0, 4)) said.add(plain(name));
    }
    if (shown === 'here') for (const [name, lon, lat] of quiet.known) {
      const [sx, sy] = px(at(lon, lat));
      if (said.has(plain(name)) || !free([sx - 4, sy - 4, sx + 4, sy + 4])) continue;
      if (write(name, 'map-known', 11.5 * text, sx, sy, 7, 4)) dots += `<circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="2.2" class="map-knowndot"/>`;
    }

    // The scale stands in the lower right corner, beside the buttons.
    const km = (px_) => ((px_ * k) / 100) * 111.2;
    const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000].filter((q) => q <= km(120)).pop() ?? 1;
    const bar = step / km(1), right = W - 76, low = H - 32 * text;
    over.innerHTML = `${lines}${dots}${names}<g class="map-scale"><path d="M${right - bar} ${low}h${bar}"/><text x="${right - bar / 2}" y="${low - 6}" text-anchor="middle" font-size="${11 * text}">${unit(step, 'kilometer', 'short')}</text></g>`;
  }

  let waiting = 0;
  const later = () => { waiting ||= requestAnimationFrame(() => { waiting = 0; draw(); }); };

  // ── Moving ──
  /** The part of the map that nothing stands over. */
  function room() {
    const side = $('.atlas-side').getBoundingClientRect(), all = field.getBoundingClientRect();
    if (side.width < W * 0.7) return { x: side.right - all.left, y: 0, w: W - (side.right - all.left), h: H };
    const card = $('[data-atlas-card]'), top = $('.atlas-chips').getBoundingClientRect().bottom - all.top;
    const low = card.hidden ? H : card.getBoundingClientRect().top - all.top;
    return { x: 0, y: top, w: W, h: Math.max(80, low - top) };
  }
  const tidy = ({ x, y, k }) => {
    const [x0, y0, x1, y1] = WORLD;
    k = between(0.03, k, Math.max((x1 - x0) / W, (y1 - y0) / H));
    return { x: between(x0, x, x1), y: between(y0, y, y1), k };
  };
  let going = 0;
  const still = () => matchMedia('(prefers-reduced-motion: reduce)').matches || document.documentElement.dataset.motion === 'off';
  function go(to, now = still()) {
    cancelAnimationFrame(going);
    to = tidy(to);
    if (now) { view = to; later(); return; }
    const a = view, begun = performance.now();
    const step = (time) => {
      const u = between(0, (time - begun) / 320, 1), e = 1 - (1 - u) ** 3;
      const k = a.k * (to.k / a.k) ** e;
      // The middle follows the zoom, so that the way there is straight on the screen.
      const f = Math.abs(to.k - a.k) < 1e-9 ? e : (k - a.k) / (to.k - a.k);
      view = u === 1 ? to : { x: a.x + (to.x - a.x) * f, y: a.y + (to.y - a.y) * f, k };
      draw();
      if (u < 1) going = requestAnimationFrame(step);
    };
    going = requestAnimationFrame(step);
  }
  /** Zoom by `f` so that the point (sx, sy) of the screen stays where it is. */
  function zoom(f, sx, sy, now) {
    const { k } = tidy({ ...view, k: view.k * f });
    go({ x: view.x + (sx - W / 2) * (view.k - k), y: view.y + (sy - H / 2) * (view.k - k), k }, now);
  }
  function fit(points, now, least = 62) {
    const xs = points.map((p) => p[0]), ys = points.map((p) => p[1]);
    const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
    const r = room();
    const k = Math.max(Math.max(least, x1 - x0) / (r.w * 0.76), Math.max(least * 0.6, y1 - y0) / (r.h * 0.76));
    go({ x: (x0 + x1) / 2 - (r.x + r.w / 2 - W / 2) * k, y: (y0 + y1) / 2 - (r.y + r.h / 2 - H / 2) * k, k }, now);
  }
  function home(now) {
    const points = here.places.map(([id]) => byId.get(id)?.xy).filter(Boolean);
    for (const { points: way } of here.routes) points.push(...way.map((p) => at(...p)));
    if (here.square) points.push(at(here.square[0], here.square[1]), at(here.square[2], here.square[3]));
    fit(points.length ? points : [at(25, 39), at(48, 27)], now);
  }
  /** Move only as far as it takes to have the place where nothing covers it. */
  function reveal(p) {
    const r = room(), [sx, sy] = px(p.xy), edge = 40;
    const dx = sx - between(r.x + edge, sx, r.x + r.w - edge), dy = sy - between(r.y + edge, sy, r.y + r.h - edge);
    if (dx || dy) go({ ...view, x: view.x + dx * view.k, y: view.y + dy * view.k });
    else later();
  }

  const fingers = new Map();
  let moved = 0, last = null, tapped = 0;
  const spread = () => {
    const [a, b] = [...fingers.values()];
    return b ? { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, d: Math.hypot(a.x - b.x, a.y - b.y) } : { ...a, d: 0 };
  };
  const spot = (e) => { const { left, top } = field.getBoundingClientRect(); return { x: e.clientX - left, y: e.clientY - top }; };
  field.addEventListener('pointerdown', (e) => {
    if (e.button) return;
    cancelAnimationFrame(going);
    field.setPointerCapture(e.pointerId);
    if (!fingers.size) moved = 0; else moved = TAP * 2;
    fingers.set(e.pointerId, spot(e));
    last = spread();
  });
  field.addEventListener('pointermove', (e) => {
    if (!fingers.has(e.pointerId)) {
      field.style.cursor = e.pointerType === 'mouse' && hit(spot(e)) ? 'pointer' : '';
      return;
    }
    fingers.set(e.pointerId, spot(e));
    const now = spread();
    moved += Math.hypot(now.x - last.x, now.y - last.y);
    if (moved > TAP) {
      const k = tidy({ ...view, k: now.d && last.d ? (view.k * last.d) / now.d : view.k }).k;
      // What was under the fingers stays under them.
      view = tidy({ x: view.x + (last.x - W / 2) * view.k - (now.x - W / 2) * k, y: view.y + (last.y - H / 2) * view.k - (now.y - H / 2) * k, k });
      later();
    }
    last = now;
  });
  const lift = (e) => {
    if (!fingers.delete(e.pointerId)) return;
    if (fingers.size) { last = spread(); return; }
    if (e.type !== 'pointerup' || moved > TAP) return;
    const point = spot(e), p = hit(point);
    if (p) return choose(p);
    if (e.timeStamp - tapped < 320) { tapped = 0; zoom(0.5, point.x, point.y); } else tapped = e.timeStamp;
  };
  field.addEventListener('pointerup', lift);
  field.addEventListener('pointercancel', lift);
  field.addEventListener('wheel', (e) => {
    e.preventDefault();
    const { x, y } = spot(e);
    zoom(Math.exp(between(-60, e.deltaY * (e.deltaMode ? 20 : 1), 60) * (e.ctrlKey ? 0.012 : 0.005)), x, y, true);
  }, { passive: false });
  field.addEventListener('keydown', (e) => {
    const by = 90 * view.k;
    const to = { ArrowLeft: [-by, 0], ArrowRight: [by, 0], ArrowUp: [0, -by], ArrowDown: [0, by] }[e.key];
    if (to) go({ ...view, x: view.x + to[0], y: view.y + to[1] }, true);
    else if (e.key === '+' || e.key === '=') zoom(0.6, W / 2, H / 2);
    else if (e.key === '-') zoom(1 / 0.6, W / 2, H / 2);
    else if (e.key === '0') home();
    else return;
    e.preventDefault();
    e.stopPropagation();
  });

  /** The place a press at (x, y) means: the name it is on, or the nearest point. */
  function hit({ x, y }) {
    const named = onScreen.find(({ box }) => box && x >= box[0] && x <= box[2] && y >= box[1] && y <= box[3]);
    if (named) return named.p;
    let best = null, least = NEAR;
    for (const { p, sx, sy, spot: point } of onScreen) {
      const d = Math.hypot(sx - x, sy - y);
      if (point && d < least) [best, least] = [p, d];
    }
    return best;
  }

  // ── A place ──
  const card = $('[data-atlas-card]');
  function choose(p) {
    if (picking && p !== chosen) from = chosen;
    picking = false;
    chosen = p;
    write();
    reveal(p);
  }
  function clear() {
    chosen = from = null;
    picking = false;
    card.hidden = true;
    later();
  }
  function write() {
    const p = chosen;
    const head = el('div', 'atlas-head');
    const name = el('h2', '', p.name);
    if (p.english) name.lang = 'en';
    const close = $('[data-atlas-close]').cloneNode(true);
    close.removeAttribute('data-atlas-close');
    close.addEventListener('click', () => { clear(); field.focus({ preventScroll: true }); });
    head.append(name, close);
    const parts = [head];
    if (from && from !== p) {
      const km = distance([from.lon, from.lat], [p.lon, p.lat]), days = Math.max(1, Math.round(km / DAY));
      parts.push(el('p', 'atlas-far', say('atlas.far', { km: unit(km < 10 ? Math.max(1, km) : Math.round(km / 5) * 5, 'kilometer'), place: from.name })));
      if (km >= DAY / 2 && km <= WALK) parts.push(el('p', '', say('atlas.walk', { days: days === 1 ? texts['atlas.day'] : say('atlas.days', { n: days }), km: unit(DAY, 'kilometer') })));
    }
    if (!p.sure) parts.push(el('p', '', texts['atlas.unsure']));
    const far = el('button', 'fl-chip', texts['atlas.from']);
    far.type = 'button';
    far.addEventListener('click', () => {
      picking = true;
      from = null;
      const pick = el('p', 'atlas-pick', texts['atlas.pick']);
      pick.tabIndex = -1;
      far.replaceWith(pick);
      pick.focus();
      later();
    });
    parts.push(far, el('p', 'atlas-named', texts['atlas.named']));
    const list = el('dl', 'atlas-where');
    const where = readWhere(p.where);
    // The book the reader came from stands first.
    where.sort((a, b) => (b[0] === here.book) - (a[0] === here.book));
    for (const [book, chapters] of where) {
      const [title, path] = books[book];
      const cells = el('dd');
      for (const [chapter, verse] of chapters) {
        const link = el('a', '', String(chapter));
        link.href = `${path}${chapter}#v${verse}`;
        link.setAttribute('aria-label', `${title} ${chapter}`);
        cells.append(link);
      }
      list.append(el('dt', '', title), cells);
    }
    parts.push(list);
    card.replaceChildren(...parts);
    card.hidden = false;
    card.scrollTop = 0;
  }
  // The passage may be on the page behind the map.
  card.addEventListener('click', (e) => { if (e.target.closest('a') && !e.metaKey && !e.ctrlKey && !e.shiftKey) dialog.close(); });

  // ── Search ──
  const search = $('.atlas-search');
  const found = $('[data-atlas-found]');
  const known = places.map((p) => ({ p, words: [p.own, ...p.also].map(plain) }));
  function look() {
    const q = plain(search.value.trim());
    found.hidden = !q;
    if (!q) return;
    const score = ({ words }) => Math.min(...words.map((w) => (w === q ? 0 : w.startsWith(q) ? 1 : w.split(/[\s-]/).some((part) => part.startsWith(q)) ? 2 : w.includes(q) ? 3 : 9)));
    const hits = known.map((one) => [score(one), one.p]).filter(([s]) => s < 9).sort((a, b) => a[0] - b[0] || a[1].rank - b[1].rank).slice(0, 8);
    found.replaceChildren(...hits.map(([, p]) => {
      const row = el('li'), button = el('button', '', p.own);
      button.type = 'button';
      if (p.english) button.lang = 'en';
      // Two places can have one name; the first passage tells them apart.
      const [book, [[chapter]]] = readWhere(p.where)[0];
      const small = el('small', '', `${books[book][0]} ${chapter}`);
      small.lang = lang;
      button.append(small);
      button.addEventListener('click', () => { search.value = ''; found.hidden = true; visit(p); });
      row.append(button);
      return row;
    }));
    if (!hits.length) found.append(el('li', 'atlas-none', texts['atlas.none']));
  }
  search.addEventListener('input', look);
  search.addEventListener('keydown', (e) => {
    const first = found.querySelector('button');
    if (e.key === 'Enter' && first && !found.hidden) { e.preventDefault(); first.click(); }
    if (e.key === 'ArrowDown' && first && !found.hidden) { e.preventDefault(); first.focus(); }
    if (e.key === 'Escape' && search.value) { e.preventDefault(); search.value = ''; look(); }
  });
  /** Go to a place from its name. */
  function visit(p, now) {
    choose(p);
    field.focus({ preventScroll: true });
    fit(from ? [from.xy, p.xy] : [p.xy], now, from ? 62 : Math.min(view.k * W, 160));
  }

  // ── What the map shows ──
  const marks = () => {
    for (const b of dialog.querySelectorAll('[data-atlas-shown]')) b.setAttribute('aria-pressed', String(b.dataset.atlasShown === shown));
    for (const b of dialog.querySelectorAll('[data-atlas-kind]')) { b.setAttribute('aria-pressed', String(kinds.has(b.dataset.atlasKind))); b.hidden = shown === 'here'; }
  };
  dialog.addEventListener('click', (e) => {
    const button = e.target.closest('button');
    if (!button) return;
    const { atlasShown, atlasKind, atlasZoom } = button.dataset;
    if (atlasShown) shown = atlasShown;
    if (atlasKind && !kinds.delete(atlasKind)) kinds.add(atlasKind);
    if (atlasShown || atlasKind) { marks(); later(); }
    if (atlasZoom === 'home') home();
    else if (atlasZoom) zoom(atlasZoom === 'in' ? 0.55 : 1 / 0.55, W / 2, H / 2);
    if ('atlasClose' in button.dataset) dialog.close();
  });

  const size = () => {
    W = field.clientWidth;
    H = field.clientHeight;
    text = parseFloat(getComputedStyle(document.documentElement).fontSize) / 16;
    root.setAttribute('width', W);
    root.setAttribute('height', H);
  };
  new ResizeObserver(() => { if (dialog.open) { size(); later(); } }).observe(field);
  document.fonts?.addEventListener?.('loadingdone', () => { widths.clear(); if (dialog.open) later(); });

  return {
    /** Open where `map`, a small map on the page, is; its book gives the colours. */
    open(map, book, place) {
      here = JSON.parse(map.dataset.here);
      for (const p of places) p.name = p.own;
      // The names stand as the chapter spells them.
      for (const [id, name] of here.places) if (byId.has(id)) byId.get(id).name = name;
      const whole = !here.book;
      mine = new Set(whole ? [] : here.places.map(([id]) => id));
      if (whole) here = { places: [], routes: [] };
      shown = whole ? 'bible' : 'here';
      for (const b of dialog.querySelectorAll('[data-atlas-shown]')) b.hidden = whole;
      kinds = new Set(['t', 'r', 'n', 'w']);
      dialog.className = `atlas ${[...(book?.classList ?? [])].find((c) => /^book-\d+$/.test(c)) ?? ''}`;
      search.value = '';
      look();
      marks();
      clear();
      dialog.showModal();
      field.focus({ preventScroll: true });
      size();
      home(true);
      if (byId.has(place)) visit(byId.get(place), true);
      draw();
    },
  };
}
