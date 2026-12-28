// src/lib/map.ts
// A map of the places in one passage, drawn on the server as one <svg> in the
// colours of the book. No libraries, no tiles, no third party.
//
// The coast is Natural Earth (public domain), 49 kB for the whole world of the
// Bible. The places are OpenBible.info (CC BY 4.0): both have to be named on /om.
// An open ring is a place whose position is uncertain.

export type Kind = 't' | 'r' | 'w' | 'n'; // town, region or island, water, mountain or valley
export interface Place { id: string; name: string; lon: number; lat: number; sure: 0 | 1; kind: Kind; verses: number[]; weight?: number }
interface Layer { scale: number; land: string; lakes: string; rivers: string }
export interface Base { wide: Layer; mid: Layer; near: Layer; origin: [number, number, number] }
/** `bend` is how far each stretch curves, to the left of the way they go: one for all, or one for each. */
export interface Route { points: (string | [number, number])[]; bend?: number | number[]; back?: boolean }
export type Point = [number, number];
type Box = [number, number, number, number];

const [LON, LAT, COS] = [-10, 47, 0.83867];
const at = (lon: number, lat: number): Point => [(lon - LON) * COS * 100, (LAT - lat) * 100];
const round = (x: number) => Math.round(x * 10) / 10;
/** About how wide a name is in Schibsted Grotesk. */
const widthOf = (text: string, size: number) => text.length * size * 0.565;

/** Names in a quiet voice, so that the reader sees where in the world this is. In the language of the page. */
export interface Names { waters: [name: string, lon: number, lat: number, span: number][]; known: [name: string, lon: number, lat: number][] }

/**
 * `over` draws on top of the land and under the names. The large map (#422) opens
 * with what stands in `data-here`: the places, the routes, the book and `square`.
 */
export interface MapOptions { width?: number; height?: number; minSpan?: number; pad?: number; routes?: Route[]; focus?: Point[]; names: Names; label: string; km: string; book?: number; square?: [west: number, north: number, east: number, south: number]; over?: (px: (lon: number, lat: number) => Point) => string }

export function mapOf(places: Place[], base: Base, { width = 350, height = 250, minSpan = 62, pad = 0.16, routes = [], focus, names: quiet, label: heard, km: unit, book, square, over }: MapOptions): string {
  const spots = places.map((p) => ({ ...p, xy: at(p.lon, p.lat) }));
  const frame = focus ? focus.map(([lon, lat]) => at(lon, lat)) : spots.map((p) => p.xy);
  const xs = frame.map((q) => q[0]), ys = frame.map((q) => q[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  let w = Math.max(minSpan, (x1 - x0) * (1 + 2 * pad)), h = Math.max((minSpan * height) / width, (y1 - y0) * (1 + 2.4 * pad));
  if (w / h > width / height) h = (w * height) / width; else w = (h * width) / height;
  const k = w / width; // map units to a pixel
  const X = (x0 + x1) / 2 - w / 2, Y = (y0 + y1) / 2 - h / 2;
  const inside = (lon0: number, lat0: number, lon1: number, lat1: number) => { const [a, b] = at(lon0, lat0), [c, d] = at(lon1, lat1); return X > a && X + w < c && Y > b && Y + h < d; };
  const layer = inside(33.45, 34.55, 37.15, 29.05) ? base.near : w < 1100 && inside(10, 43.5, 40, 28) ? base.mid : base.wide;
  const px = ([x, y]: Point): Point => [(x - X) / k, (y - Y) / k];

  const km = ((k * width) / 100) * 111.2;
  const step = [5, 10, 20, 50, 100, 200, 500, 1000].filter((q) => q < km / 3.2).pop() ?? 5;
  const bar = (step / km) * width;
  // The scale, and the button that opens the large map (views/atlas.tsx).
  const taken: Box[] = [[width - 20 - bar, height - 30, width, height], [width - 50, 0, width, 50]];
  const onRoute: Box[] = [];
  const hits = (r: Box) => (q: Box) => q[0] < r[2] && r[0] < q[2] && q[1] < r[3] && r[1] < q[3];
  const free = (r: Box) => r[0] > 3 && r[2] < width - 3 && r[1] > 3 && r[3] < height - 3 && !taken.some(hits(r));
  for (const p of spots) if (p.kind === 't' || p.kind === 'n') { const [x, y] = px(p.xy); taken.push([x - 5, y - 5, x + 5, y + 5]); }

  /** A name beside its point where there is room, or nothing: the point is there and can be pressed. */
  const name = (text: string, x: number, y: number, size: number, cls: string, gap: number, extra = '') => {
    const l = widthOf(text, size);
    const tries: [number, number, 'start' | 'middle' | 'end'][] = gap
      ? [[x + gap, y + size * 0.36, 'start'], [x - gap, y + size * 0.36, 'end'], [x, y - gap - 2, 'middle'], [x, y + gap + size * 0.8, 'middle'], [x + gap * 0.8, y - gap * 0.6, 'start'], [x + gap * 0.8, y + gap * 0.6 + size * 0.7, 'start'], [x - gap * 0.8, y - gap * 0.6, 'end'], [x - gap * 0.8, y + gap * 0.6 + size * 0.7, 'end']]
      : [[x, y, 'middle']];
    for (const [a, c, anchor] of tries) {
      const left = anchor === 'start' ? a : anchor === 'end' ? a - l : a - l / 2;
      const r: Box = [left - 2, c - size * 0.86, left + l + 2, c + size * 0.28];
      if (!free(r) || (cls !== 'map-place' && onRoute.some(hits(r)))) continue;
      taken.push(r);
      return `<text x="${round(a)}" y="${round(c)}" text-anchor="${anchor}" font-size="${size}" class="${cls}"${extra}>${Bun.escapeHTML(text)}</text>`;
    }
    return '';
  };

  let lines = '';
  for (const { points, bend = 0.14, back } of routes) {
    const q = points.map((p) => { if (typeof p !== 'string') return px(at(...p)); const spot = spots.find((s) => s.id === p); if (!spot) throw new Error(`Not on this map: ${p}`); return px(spot.xy); });
    let d = `M${round(q[0]![0])} ${round(q[0]![1])}`;
    for (let i = 1; i < q.length; i++) {
      const a = q[i - 1]!, c = q[i]!;
      const f = typeof bend === 'number' ? bend : (bend[i - 1] ?? 0.14);
      const m: Point = [(a[0] + c[0]) / 2 + (c[1] - a[1]) * f, (a[1] + c[1]) / 2 - (c[0] - a[0]) * f];
      d += `Q${round(m[0])} ${round(m[1])} ${round(c[0])} ${round(c[1])}`;
      for (let u = 0.15; u < 0.9; u += 0.1) { const [x, y] = [0, 1].map((j) => (1 - u) ** 2 * a[j]! + 2 * u * (1 - u) * m[j]! + u * u * c[j]!) as Point; onRoute.push([x - 4, y - 4, x + 4, y + 4]); }
    }
    lines += `<path d="${d}" class="map-route${back ? ' map-back' : ''}"/><circle r="4.6" class="map-walker" style="offset-path:path('${d}')"/>`;
  }

  let dots = '', text = '';
  for (const p of [...spots].sort((a, b) => (b.weight ?? 1) - (a.weight ?? 1))) {
    const [x, y] = px(p.xy), i = spots.indexOf(p);
    if (p.kind === 'r') { const big = p.name.toUpperCase(); text += name(big, x, y, 10.5, 'map-region', 0) || name(big, x, y - 12, 10.5, 'map-region', 0) || name(big, x, y + 14, 10.5, 'map-region', 0); continue; }
    if (p.kind === 'w') { text += name(p.name, x, y, 12, 'map-water', 0) || name(p.name, x, y, 12, 'map-water', 5); continue; }
    dots += `<circle cx="${round(x)}" cy="${round(y)}" r="4.4" class="${p.sure ? 'map-dot' : 'map-unsure'}" data-place="${i}"/>`;
    text += name(p.name, x, y, 13, 'map-place', 8, ` data-place="${i}"`);
  }
  // «Egypte» in the text and «Égypte» among the known names are one place.
  const plain = (n: string) => n.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase();
  const said = new Set(places.map((p) => plain(p.name)));
  for (const [t, lon, lat, span] of quiet.waters) {
    const [x, y] = px(at(lon, lat));
    if (said.has(plain(t)) || w <= span * 22 || w >= span * 420 || x <= 0 || x >= width || y <= 0 || y >= height) continue;
    const q = name(t, x, y, 11.5, 'map-water', 0);
    if (q) { text += q; said.add(plain(t)); }
  }
  for (const [t, lon, lat] of quiet.known) {
    const [x, y] = px(at(lon, lat));
    if (said.has(plain(t)) || !free([x - 4, y - 4, x + 4, y + 4])) continue;
    const q = name(t, x, y, 11.5, 'map-known', 7);
    if (q) text += `<circle cx="${round(x)}" cy="${round(y)}" r="2.2" class="map-knowndot"/>${q}`;
  }
  const s = layer.scale;
  const here = {
    book,
    square,
    places: places.map((p) => [p.id, p.name]),
    routes: routes.map(({ points, bend = 0.14, back }) => ({ back, bend, points: points.map((p) => (typeof p === 'string' ? spots.filter((s) => s.id === p).map((s) => [s.lon, s.lat])[0] : p)) })),
  };
  return `<svg class="map art" data-here="${Bun.escapeHTML(JSON.stringify(here))}" viewBox="0 0 ${width} ${height}" role="img" aria-label="${Bun.escapeHTML(heard)}"><rect width="${width}" height="${height}" class="map-sea"/><g transform="scale(${1 / k / s}) translate(${-X * s} ${-Y * s})"><path d="${layer.land}" class="map-land"/><path d="${layer.rivers}" class="map-river"/><path d="${layer.lakes}" class="map-lake"/></g>${over?.((lon, lat) => px(at(lon, lat))) ?? ''}${lines}${dots}${text}<g class="map-scale"><path d="M${round(width - 12 - bar)} ${height - 10}h${round(bar)}"/><text x="${round(width - 12 - bar / 2)}" y="${height - 15}" text-anchor="middle" font-size="10.5">${step} ${unit}</text></g></svg>`;
}

/** One line of places.json: [id, Norwegian name, English name, lon, lat, sure, kind, verses, other spellings]. */
export type PlaceLine = [string, string, string, number, number, 0 | 1, Kind, [number, number, number][], string[]?];

/** «Tyrus» in one chapter is «Tyros» in the next: the map takes the spelling that stands in the text. */
export function spelled([, name, , , , , , , also = []]: PlaceLine, text: string): string {
  const stands = (n: string) => new RegExp(`(?<![\\p{L}'’-])${n.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}s?(?!\\p{L})`, 'u').test(text);
  return [name, ...also].find(stands) ?? name;
}

/** The places of one chapter with the verses they stand in; the most mentioned weigh most. */
export function placesIn(all: PlaceLine[], book: number, chapter: number, nameOf: (line: PlaceLine) => string): Place[] {
  return all.flatMap((line) => {
    const [id, , , lon, lat, sure, kind, verses] = line;
    const here = verses.filter(([b, c]) => b === book && c === chapter).map(([, , v]) => v);
    return here.length ? [{ id, name: nameOf(line), lon, lat, sure, kind, verses: here, weight: here.length + sure * 0.5 }] : [];
  });
}
