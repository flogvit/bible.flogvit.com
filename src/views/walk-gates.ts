// The gate a period begins with on the walk through time (docs/claude/vandring.md):
// each built the way that time built, in the colours of the period's cover, with
// the cover itself over the opening. 200 wide, 170 high; the road goes through
// the middle.

import { drawn } from '../lib/chapter-pictures.ts';

const each = (n: number, draw: (i: number) => string) => Array.from({ length: n }, (_, i) => draw(i)).join('');
const box = (x: number, y: number, w: number, h: number, fill: string) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="var(${fill})"/>`;
const path = (d: string, fill: string) => `<path d="${d}" fill="var(${fill})"/>`;
const line = (d: string, stroke: string, width: number) => `<path d="${d}" fill="none" stroke="var(${stroke})" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round"/>`;
/** The same on the other side of the road. */
const mirrored = (inside: string) => `${inside}<g transform="matrix(-1 0 0 1 200 0)">${inside}</g>`;

/** A row of teeth along the top of a wall. */
const teeth = (x: number, y: number, n: number, wide: number, high: number, fill: string) => each(n, (i) => box(x + i * wide * 1.7, y - high, wide, high + 1, fill));
/** The joints between the stones. */
function joints(x: number, y: number, w: number, h: number, course: number, long: number): string {
  let d = '';
  for (let row = 1; row * course < h; row++) d += `M${x} ${y + row * course}h${w}`;
  for (let row = 0; row * course < h; row++) for (let at = (row % 2 ? long / 2 : long); at < w; at += long) d += `M${x + at} ${y + row * course}v${Math.min(course, h - row * course)}`;
  return `<path d="${d}" stroke="var(--d)" stroke-width=".7" opacity=".55" fill="none"/>`;
}

/** The cover of the period, round, in a frame of gold. */
function medal(id: string, cover: string, x: number, y: number, r: number): string {
  return `<clipPath id="gate-${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath><circle cx="${x}" cy="${y}" r="${r + 2.4}" fill="var(--g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="var(--a)"/><g clip-path="url(#gate-${id})"><svg x="${x - r}" y="${y - r}" width="${r * 2}" height="${r * 2}" viewBox="0 0 120 120"><use href="${cover}"/></svg></g>`;
}

/** What a day is about, round, in the same frame: the days of Holy Week have no cover of their own. */
function token(name: string, x: number, y: number, r: number): string {
  const it = drawn().get(name)!;
  const [bx, by, w, h] = it.box;
  const scale = (r * 1.42) / Math.max(w, h);
  return `<circle cx="${x}" cy="${y}" r="${r + 2.4}" fill="var(--g)"/><circle cx="${x}" cy="${y}" r="${r}" fill="var(--a)"/><g transform="translate(${(x - (bx + w / 2) * scale).toFixed(2)} ${(y - (by + h / 2) * scale).toFixed(2)}) scale(${scale.toFixed(3)})">${it.inside}</g>`;
}
/** A branch of a palm from 0,0: the rib, and its leaves on both sides. */
const branch = (x: number, y: number, turn: number, size: number) =>
  `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${size})">${each(9, (i) => `<path d="M${8 + i * 7} ${(-0.012 * (8 + i * 7) ** 2).toFixed(1)}q${6 - i * 0.2} -${15 - i * 1.1} ${15 - i} -${17 - i * 1.2}q-4 ${10 - i * 0.5} -${11 - i} ${19 - i * 1.2}zM${8 + i * 7} ${(-0.012 * (8 + i * 7) ** 2).toFixed(1)}q${8 - i * 0.3} ${11 - i * 0.9} ${18 - i} ${9 - i * 0.8}q-8 -${8 - i * 0.5} -${15 - i} -${10 - i}z" fill="var(--${i % 2 ? 'a' : 'm'})"/>`)}${line('M0 0Q38 -4 74 -66', '--d', 1.8).replace('Q38 -4 74 -66', 'Q40 -2 72 -62')}</g>`;
/** Large stones with a border round each, as Herod had them cut. */
const ashlar = (x: number, y: number, w: number, h: number, course: number) => each(Math.ceil(h / course), (row) => each(2, (i) => {
  const split = row % 2 ? 0.38 : 0.62;
  const [at, wide] = i ? [x + w * split, w * (1 - split)] : [x, w * split];
  const high = Math.min(course, h - row * course);
  return high > 3 ? `<rect x="${(at + 1.4).toFixed(1)}" y="${y + row * course + 1.4}" width="${(wide - 2.8).toFixed(1)}" height="${(high - 2.8).toFixed(1)}" fill="none" stroke="var(--d)" stroke-width=".7" opacity=".5"/>` : '';
}));

const GATES: Record<string, (cover: string) => string> = {
  // Out of the dark there is no gate, only the round of the first page.
  creation: (cover) => medal('creation', cover, 100, 84, 62),

  // The door of a tent.
  patriarchs: (cover) => `
    ${mirrored(line('M8 62L-14 150', '--g', 1.6) + box(36, 44, 5, 126, '--d') + path('M100 6C70 24 34 40 2 52L-4 170H34C38 128 52 88 100 66z', '--a') + path('M100 66C52 88 38 128 34 170H44C48 132 60 96 100 74z', '--d') + line('M2 52C34 40 70 24 100 6', '--g', 3) + line('M0 84C26 74 52 60 74 46M-2 122C16 112 34 98 46 84', '--m', 5) + line('M-1 95C22 86 44 73 62 60', '--g', 1.4))}
    ${line('M100 2v14', '--g', 2)}${medal('patriarchs', cover, 100, 40, 23)}`,

  // The towers of Egypt.
  exodus: (cover) => `
    ${mirrored(`${box(3, 4, 2.6, 60, '--d') + path('M5.6 5h15l-5 5 5 5h-15z', '--g') + path('M6 170L15 34H47L52 170z', '--a') + path('M40 34H47L52 170H42z', '--d') + path('M9 24H53L48 35H14z', '--m') + box(12, 35, 37, 3, '--g')}${each(4, (i) => path(`M${17 + i * 7} 56l3 -9 3 9z`, '--g'))}${line('M13 62H49M12 92H50M10 126H50', '--m', 1.6)}${path('M20 86c0 -8 3 -13 7 -13s7 5 7 13z', '--l') + box(24.5, 66, 5, 6, '--g')}${line('M16 116l6 -10 6 10 6 -10 6 10M15 156l6 -12 6 12 6 -12 7 12', '--m', 2)}`)}
    ${box(46, 62, 108, 17, '--a')}${box(46, 77, 108, 4, '--d')}${path('M43 53H157L152 63H48z', '--m')}${box(47, 63, 106, 2.4, '--g')}
    ${mirrored(path('M78 47C62 36 46 36 30 42c8 1 13 4 18 8 -4 0 -8 1 -11 3 14 1 28 1 42 0z', '--l'))}
    ${medal('exodus', cover, 100, 44, 22)}`,

  // The gate of a walled town.
  conquest: (cover) => `
    ${teeth(-4, 58, 13, 9.6, 10, '--a')}
    ${path('M-4 58H204V170H150V118C150 60 50 60 50 118V170H-4z', '--a')}${joints(-4, 58, 52, 112, 14, 22)}${joints(152, 58, 52, 112, 14, 22)}
    ${path('M50 170V118C50 60 150 60 150 118V170H143V119C143 71 57 71 57 119V170z', '--d')}
    ${each(9, (i) => { const a = Math.PI * (1 - (i + 0.5) / 9); return `<path d="M${(100 + 47 * Math.cos(a)).toFixed(1)} ${(114 - 41 * Math.sin(a)).toFixed(1)}L${(100 + 59 * Math.cos(a)).toFixed(1)} ${(114 - 53 * Math.sin(a)).toFixed(1)}" stroke="var(--m)" stroke-width="9"/>`; })}
    ${mirrored(box(14, 84, 12, 18, '--d') + path('M14 84a6 6 0 0 1 12 0z', '--d') + box(-4, 63, 54, 3, '--g'))}
    ${medal('conquest', cover, 100, 42, 24)}`,

  // The king's house.
  'united-kingdom': (cover) => `
    ${mirrored(box(10, 56, 30, 114, '--a') + box(32, 56, 8, 114, '--d') + each(3, (i) => box(14.5 + i * 6.5, 62, 2, 100, '--m')) + path('M4 56C8 40 14 44 25 34C36 44 42 40 46 56z', '--g') + path('M12 56C14 46 20 46 25 40C30 46 36 46 38 56z', '--l') + box(5, 164, 40, 6, '--m') + path('M46 66C50 100 46 130 58 170H46z', '--l') + path('M46 66H72C70 92 56 108 50 122C52 100 50 84 46 66z', '--g'))}
    ${box(0, 46, 200, 13, '--a')}${box(0, 56, 200, 3.4, '--d')}${each(16, (i) => `<circle cx="${8 + i * 12.3}" cy="52" r="2.6" fill="var(--g)"/>`)}
    ${path('M60 46L54 16L74 30L84 8L100 26L116 8L126 30L146 16L140 46z', '--g')}
    ${medal('united-kingdom', cover, 100, 40, 22)}`,

  // One arch, and it is broken in two.
  'divided-kingdom': (cover) => `
    <g transform="rotate(-2.4 20 170)">${path('M6 170V62C6 34 50 20 92 18L84 40L96 56L88 66C62 70 48 84 48 116V170z', '--a')}${path('M48 170V116C48 84 62 70 88 66L92 60C58 64 40 82 40 116V170z', '--d')}${joints(7, 70, 32, 100, 15, 20)}${line('M10 62C14 40 52 26 90 24', '--g', 2.6)}</g>
    <g transform="rotate(3.4 184 170)">${path('M194 170V66C194 40 150 26 112 24L106 42L114 58L106 70C136 74 152 90 152 118V170z', '--m')}${path('M152 170V118C152 90 136 74 106 70L110 64C142 68 160 88 160 118V170z', '--d')}${joints(161, 74, 32, 96, 15, 20)}${line('M190 66C186 46 150 32 112 30', '--g', 2.6)}</g>
    ${path('M84 84l7 -4 5 7 -8 5zM106 92l6 -5 6 6 -7 6zM94 104l5 -3 4 5 -6 4z', '--m')}
    ${line('M100 -4V8', '--g', 1.6)}${medal('divided-kingdom', cover, 100, 30, 21)}`,

  // The blue gate of Babylon.
  exile: (cover) => {
    const lion = (x: number, y: number) => `<g transform="translate(${x} ${y})">${path('M0 6c0 -4 4 -6 8 -5h9c4 0 6 2 6 5v7h-3v-5h-9v5h-3v-5l-3 0v5h-3z', '--g')}<circle cx="24.500" cy="3.500" r="4.600" fill="var(--g)"/>${line('M1 5C-3 3 -3 -1 0 -3', '--g', 1.5)}</g>`;
    return `
    ${mirrored(`${path('M2 170V40H50V170z', '--a')}${joints(2, 40, 48, 130, 7, 12)}${box(43, 40, 7, 130, '--d')}${each(4, (i) => path(`M${1 + i * 13} 41v-7h3v-6h4v-6h1v6h4v6h3v7z`, '--a'))}${box(2, 44, 48, 2.6, '--g')}${box(2, 58, 48, 2.6, '--g')}${each(5, (i) => `<circle cx="${7 + i * 9.4}" cy="52" r="2.600" fill="var(--l)"/><circle cx="${7 + i * 9.4}" cy="52" r="1" fill="var(--g)"/>`)}${lion(9, 74)}${lion(9, 104)}${lion(9, 134)}${box(2, 156, 48, 2.4, '--g')}`)}
    ${path('M48 170V60H152V170H146V122C146 66 54 66 54 122V170z', '--a')}${joints(50, 60, 100, 22, 7, 12)}
    <path d="M54 170V122C54 66 146 66 146 122V170" fill="none" stroke="var(--g)" stroke-width="3"/><path d="M58 170V123C58 72 142 72 142 123V170" fill="none" stroke="var(--l)" stroke-width="1.600" opacity=".8"/>
    ${each(7, (i) => path(`M${54 + i * 13} 61v-6h3v-5h4v-5h1v5h4v5h3v6z`, '--a'))}
    ${medal('exile', cover, 100, 40, 22)}`;
  },

  // The wall is being built again.
  return: (cover) => `
    ${path('M-4 170V56H50V170z', '--a')}${joints(-4, 56, 54, 114, 15, 24)}${box(43, 56, 7, 114, '--d')}${teeth(-4, 56, 4, 9, 9, '--a')}
    ${path('M150 170V92H166V80H184V96H204V170z', '--a')}${joints(150, 98, 54, 72, 15, 24)}${box(150, 92, 7, 78, '--d')}
    ${path('M-4 112H50V126H-4zM150 140H204V154H150z', '--m')}
    ${line('M158 92V34M196 96V34M150 58H204M150 34H204M158 58L196 34', '--g', 3)}${box(150, 55, 54, 3.4, '--l')}
    ${line('M176 34L150 6L110 14M150 6L176 6', '--d', 2.4)}${line('M176 6V18', '--d', 1.2)}${box(167, 18, 18, 11, '--l')}${box(167, 26, 18, 3, '--m')}
    ${box(44, 60, 112, 12, '--m')}${box(44, 70, 112, 3, '--d')}
    ${medal('return', cover, 100, 38, 22)}`,

  // Greece has come. In the gable stands a lamp that has gone out.
  intertestamental: () => {
    const lamp = drawn().get('lampout');
    const [x, y, w] = lamp!.box;
    const scale = 34 / w;
    return `
    ${mirrored(each(2, (i) => box(4 + i * 24, 60, 15, 104, '--l') + box(14 + i * 24, 60, 5, 104, '--m') + each(2, (k) => box(7 + i * 24 + k * 4.4, 64, 1.2, 96, '--m')) + box(1 + i * 24, 55, 21, 6, '--l') + box(1 + i * 24, 160, 21, 5, '--m')))}
    ${box(-6, 164, 58, 6, '--l')}${box(148, 164, 58, 6, '--l')}
    ${box(-8, 44, 216, 11, '--l')}${box(-8, 52, 216, 3, '--m')}${each(18, (i) => box(-4 + i * 12, 45.5, 5, 5.5, '--m'))}
    ${path('M-10 44L100 0L210 44z', '--m')}${path('M10 41L100 5L190 41z', '--a')}
    <g transform="translate(${83 - x * scale} ${16 - y * scale}) scale(${scale})">${lamp!.inside}</g>`;
  },

  // The posts and the roof of a stable.
  jesus: (cover) => `
    ${mirrored(path('M100 6L-10 62L-4 76L100 24z', '--d') + path('M100 -4L-14 54L-10 66L100 11z', '--g') + each(9, (i) => line(`M${-8 + i * 12} ${58 - i * 6.2}l-3 11`, '--d', 1.4)) + box(22, 58, 13, 112, '--d') + box(22, 58, 5, 112, '--g') + line('M35 88L58 66', '--d', 7) + path('M8 170c2 -10 8 -16 14 -16s8 8 24 16z', '--l') + line('M12 166l5 -9M22 166l1 -10M32 167l-4 -9', '--g', 1.4))}
    ${box(8, 58, 184, 11, '--d')}${box(8, 58, 184, 4, '--g')}
    ${medal('jesus', cover, 100, 40, 21)}`,

  // An arch of Rome.
  'early-church': (cover) => `
    ${path('M4 170V22H196V170H146V116C146 62 54 62 54 116V170z', '--a')}${box(-2, 12, 204, 12, '--m')}${box(-6, 8, 212, 6, '--l')}
    ${path('M54 170V116C54 62 146 62 146 116V170H139V117C139 73 61 73 61 117V170z', '--d')}
    ${mirrored(box(12, 72, 11, 92, '--l') + box(20, 72, 3, 92, '--m') + box(34, 72, 11, 92, '--l') + box(42, 72, 3, 92, '--m') + box(9, 66, 40, 7, '--l') + box(9, 162, 40, 8, '--l') + `<path d="M23.500 96h10v34h-10z" fill="var(--d)"/><path d="M23.500 96a5 5 0 0 1 10 0z" fill="var(--d)"/>`)}
    ${box(4, 58, 192, 5, '--m')}${mirrored(line('M14 34H62M14 42H56M14 50H60', '--l', 2.4))}
    ${medal('early-church', cover, 100, 38, 21)}`,

  // ── Holy Week: a door for each day ──

  // Palms lean over the road, and cloaks lie on it.
  'palm-sunday': () => `
    ${mirrored(`${path('M4 170C10 130 14 92 30 52L37 54C24 94 20 132 18 170z', '--d')}${path('M4 170C10 130 14 92 30 52L33 53C20 94 14 132 11 170z', '--m')}${branch(33, 52, -62, 0.72)}${branch(33, 52, -24, 0.86)}${branch(33, 52, 8, 0.98)}${branch(33, 52, 36, 0.8)}${branch(33, 52, -104, 0.66)}${branch(33, 52, 176, 0.5)}`)}
    ${token('donkey', 100, 42, 23)}`,

  // The gate of the temple: dressed stones, a vine of gold over it, and the doors are open.
  monday: () => `
    ${mirrored(`${box(-2, 30, 46, 140, '--l')}${ashlar(-2, 30, 46, 140, 20)}${box(38, 30, 6, 140, '--m')}${path('M44 170V74L60 84V170z', '--a')}${line('M48 82V168M55 86V168', '--d', 0.9)}${each(5, (i) => `<circle cx="51.500" cy="${96 + i * 16}" r="1.800" fill="var(--g)"/>`)}`)}
    ${box(-6, 18, 212, 14, '--l')}${box(-6, 29, 212, 3.4, '--m')}${box(-10, 11, 220, 8, '--a')}${each(18, (i) => path(`M${-4 + i * 12} 11l3.500 -7 3.500 7z`, '--a'))}
    ${line('M44 62C60 44 78 74 100 58S140 44 156 62', '--a', 2.6)}${each(10, (i) => { const x = 50 + i * 11.1; const y = 58 + 6 * Math.sin(i * 1.9); return [[0, 0], [3.4, 1], [1.700, 3.800]].map(([dx, dy]) => `<circle cx="${(x + dx!).toFixed(1)}" cy="${(y + dy!).toFixed(1)}" r="2.100" fill="var(--g)"/>`).join(''); })}
    ${token('doves', 100, 32, 22)}`,

  // The long row of pillars where he walked and taught.
  tuesday: () => `
    ${mirrored(`${each(2, (i) => { const [x, w, y] = [[0, 19, 50], [33, 12, 66]][i]!; return `${box(x!, y!, w!, 120 - i * 14, '--l')}${box(x! + w! * 0.66, y!, w! * 0.34, 120 - i * 14, '--m')}${box(x! - 3, y! - 7, w! + 6, 8, '--g')}${box(x! - 3, 164 - i * 14, w! + 6, 7, '--l')}`; })}`)}
    ${path('M-10 24H210V44H156L150 60H50L44 44H-10z', '--a')}${path('M-10 24H210V30H-10z', '--d')}${path('M44 44H156L150 60H50z', '--d')}${each(7, (i) => line(`M${56 + i * 14.700} 44L${60 + i * 13.300} 60`, '--a', 2))}
    ${each(13, (i) => box(-6 + i * 17, 33, 9, 6, '--m'))}
    ${token('cornerstone', 100, 34, 23)}`,

  // The door of a house in Bethany, with a light beside it.
  wednesday: () => `
    ${path('M-6 170V46H206V170H146V90H54V170z', '--l')}${path('M146 90H152V170H146zM54 90H146V97H54z', '--m')}${box(-10, 38, 220, 10, '--a')}${box(-10, 46, 220, 3, '--d')}
    ${box(48, 84, 104, 7, '--d')}${box(48, 84, 7, 86, '--d')}${box(145, 84, 7, 86, '--d')}
    ${path('M8 92a11 11 0 0 1 22 0v20H8z', '--d')}<circle cx="19" cy="97" r="9" fill="var(--g)" opacity=".4"/>${path('M12 108h14l-3 4h-8z', '--g')}${path('M19 106q-4 -4 0 -10q4 6 0 10z', '--g')}
    ${box(168, 98, 20, 20, '--d')}${line('M178 98v20M168 108h20', '--m', 1.6)}
    ${line('M176 38L190 2M190 38L204 2M179 30h14M183 20h14M187 10h14', '--d', 2.4)}
    ${token('coins30', 100, 38, 23)}`,

  // The stairs up to the room, and it is light up there.
  thursday: () => `
    ${path('M-6 170V26H206V170H148V118C148 82 52 82 52 118V170z', '--l')}${path('M148 170V118C148 82 52 82 52 118V170H58V120C58 92 142 92 142 120V170z', '--m')}${box(-10, 19, 220, 9, '--a')}${box(-10, 26, 220, 3, '--d')}
    ${each(7, (i) => box(-6 + i * 8, 158 - i * 13, 60 - i * 8, 13, '--a') + box(-6 + i * 8, 158 - i * 13, 60 - i * 8, 2.6, '--m'))}
    ${each(2, (i) => `<circle cx="${i ? 176 : 24}" cy="52" r="24" fill="var(--g)" opacity=".28"/><path d="M${i ? 165 : 13} 66V50a11 11 0 0 1 22 0V66z" fill="var(--g)"/>${line(`M${i ? 176 : 24} 40V66M${i ? 165 : 13} 54h22`, '--d', 1.6)}`)}
    ${token('breadwine', 100, 42, 24)}`,

  // The gate of the city, before it is light.
  friday: () => `
    ${teeth(-8, 34, 13, 9.8, 10, '--a')}${path('M-8 34H208V170H148V104C148 62 52 62 52 104V170H-8z', '--a')}${joints(-8, 44, 60, 126, 15, 24)}${joints(148, 44, 60, 126, 15, 24)}
    ${path('M52 170V104C52 62 148 62 148 104V170H141V106C141 74 59 74 59 106V170z', '--d')}
    ${mirrored(`${path('M59 170V112L74 120V170z', '--d')}${line('M62 118V168M68 121V168', '--m', 1)}${box(25, 82, 3.600, 24, '--d')}${path('M20 84h13.600l-3 7h-7.600z', '--d')}<circle cx="27" cy="74" r="14" fill="var(--g)" opacity=".26"/>${path('M21 84q-3 -9 3 -14q0 5 3 5q-1 -7 4 -11q0 7 3 10q3 5 0 10z', '--g')}`)}
    ${token('thorncrown', 100, 40, 24)}`,

  // The tomb in the rock. It is dark in there, and the road goes in.
  saturday: () => `
    ${path('M-70 176L-52 92L-20 44L24 12L74 -8L128 -4L176 20L216 62L246 110L262 176z', '--a')}${path('M128 -4L176 20L216 62L246 110L262 176H206L196 110L168 62z', '--d')}${path('M-20 44L24 12L74 -8L60 24L14 52L-14 92z', '--m')}
    ${path('M52 176V108C52 66 148 66 148 108V176z', '--d')}<path d="M58 176V110C58 74 142 74 142 110V176z" fill="#07060b"/>
    <circle cx="176" cy="132" r="42" fill="var(--m)"/><circle cx="172" cy="130" r="42" fill="var(--l)"/><circle cx="172" cy="130" r="31" fill="none" stroke="var(--m)" stroke-width="2.400"/><circle cx="172" cy="130" r="5" fill="var(--m)"/>
    ${token('lampout', 100, 34, 20)}`,

  // The same tomb from the inside: the stone is gone, and the sun has come up.
  easter: () => {
    const rock = 'M-900 -700H1100V172H156V98C156 40 44 40 44 98V172H-900z';
    return `
    <radialGradient id="gate-easter-light"><stop offset="0" stop-color="#fffbe6"/><stop offset=".55" stop-color="#ffe9a8" stop-opacity=".82"/><stop offset="1" stop-color="#ffdf8c" stop-opacity="0"/></radialGradient>
    <circle cx="100" cy="108" r="92" fill="url(#gate-easter-light)" class="walk-light"/>
    <path d="${rock}" fill="#0f0d15"/>
    <path d="M44 172V98C44 40 156 40 156 98V172H168V96C168 22 32 22 32 96V172z" fill="#2a2431"/><path d="M44 172V98C44 40 156 40 156 98V172H160V97C160 35 40 35 40 97V172z" fill="#ffe3a0" opacity=".8"/>
    <linearGradient id="gate-easter-floor" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffe9b0" stop-opacity=".34"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></linearGradient>
    <path d="M44 172L-30 262H230L156 172z" fill="url(#gate-easter-floor)"/>
    <path d="M126 172C118 156 118 116 134 92C150 96 156 106 156 120V172z" fill="#6f6072"/><path d="M126 172C118 156 118 116 134 92C138 93 141 94 143 96C130 118 130 154 138 172z" fill="#a8949f"/>`;
  },

  // ── The road the book came: a door for each part ──

  // A tent of goat hair, and its two cloths are tied to the sides. It is light in there.
  told: () => `
    <radialGradient id="gate-told-light" cx=".5" cy=".62"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".62"/><stop offset="1" stop-color="#ffdf9a" stop-opacity=".06"/></radialGradient><path d="M44 170C50 142 56 112 56 84C72 76 88 64 100 52C112 64 128 76 144 84C144 112 150 142 156 170z" fill="url(#gate-told-light)"/>
    ${mirrored(`${line('M14 54L-22 158M-22 158l-5 8', '--g', 1.5)}${box(50, 24, 4.600, 146, '--d')}${path('M100 10C78 26 46 40 8 50L-10 170H30C42 142 50 108 52 74C70 66 88 54 100 40z', '--a')}${path('M52 74C50 108 42 142 30 170H44C50 142 56 112 56 84C72 76 88 64 100 52V40C88 54 70 66 52 74z', '--d')}${each(4, (i) => line(`M${4 - i * 3} ${74 + i * 24}C${22 - i * 2} ${70 + i * 24} ${36 - i * 2} ${64 + i * 24} ${50 - i * 3.500} ${56 + i * 25}`, i % 2 ? '--g' : '--m', i % 2 ? 1.300 : 4.200))}${path('M31 128C38 124 46 124 51 128C46 134 38 134 31 128z', '--g')}${line('M41 131l-3 14M43 131l2 13', '--g', 1.600)}${line('M8 50C46 40 78 26 100 10', '--g', 2.600)}`)}
    ${line('M100 -6V14', '--d', 3)}${token('campfire', 100, 34, 21)}`,

  // Two rolls stand beside the road, and what is written on them goes over it.
  scrolls: () => {
    const words = (x: number, y: number, many: number) => line(each(many, (i) => `M${x + i * 7.200} ${y + (i % 3)}l${[3, 0, 2.600][i % 3]} ${[3.400, 4.200, -3][i % 3]}`), '--d', 1.300);
    return `
    ${path('M26 30C60 46 140 46 174 30V70C140 86 60 86 26 70z', '--l')}${path('M26 64C60 80 140 80 174 64V70C140 86 60 86 26 70z', '--m')}
    <g opacity=".62">${words(56, 44, 5)}${words(118, 44, 4)}${words(54, 54, 5)}${words(118, 54, 5)}${words(56, 64, 5)}${words(118, 64, 4)}</g>
    ${mirrored(`${box(8, 8, 30, 152, '--l')}${box(28, 8, 10, 152, '--m')}${each(3, (i) => box(8, 52 + i * 34, 30, 2, '--m'))}${box(20, -4, 6, 14, '--a')}${box(20, 158, 6, 12, '--a')}<circle cx="23" cy="-5" r="6" fill="var(--g)"/>${box(3, 4, 40, 7, '--a')}${box(33, 4, 10, 7, '--d')}${box(3, 157, 40, 7, '--a')}${box(33, 157, 10, 7, '--d')}${box(3, 4, 40, 2, '--g')}${box(3, 157, 40, 2, '--g')}${path('M8 86H38V92H8z', '--g')}${path('M20 92l-4 20 5 -3 4 4 2 -21z', '--g')}`)}
    ${token('jarscroll', 100, 40, 23)}`;
  },

  // A book stands open, as high as a house, and the road goes through it.
  'by-hand': () => `
    ${mirrored(`${path('M100 20C74 2 34 2 -6 16V170H56V112C56 84 74 70 100 68z', '--d')}${path('M100 24C76 8 36 8 0 20V164H56V112C56 84 74 70 100 68z', '--l')}${path('M100 24C96 21 90 18 84 16V70C89 69 95 68 100 68z', '--m')}${each(8, (i) => line(`M${i < 2 ? 32 : 8} ${36 + i * 15}H${i < 2 ? 76 - i * 4 : 47}`, '--m', 1.800))}${box(7, 28, 19, 21, '--a')}${box(9, 30, 15, 17, '--g')}${path('M12 44C12 36 16 32 21 33C19 37 19 41 21 44z', '--a')}${path('M4 54C8 70 1 84 5 100C8 114 2 128 5 142', '--l')}${line('M4 54C8 70 1 84 5 100C8 114 2 128 5 146', '--g', 1.800)}${each(5, (i) => `<circle cx="${i % 2 ? 2.500 : 7.500}" cy="${62 + i * 18}" r="2.200" fill="var(--a)"/>`)}${box(-6, 160, 62, 6, '--a')}`)}
    ${token('quill', 100, 36, 22)}`,

  // The press: two posts, a beam, and the screw that is turned down. What is printed hangs to dry.
  printed: () => {
    const sheet = (x: number, y: number, turn: number) => `<g transform="translate(${x} ${y}) rotate(${turn})">${box(0, 0, 27, 36, '--l')}${box(13.500, 0, 13.500, 36, '--m')}<g opacity=".7">${each(8, (i) => line(`M3 ${5 + i * 3.800}h${i === 7 ? 4 : 8}M16 ${5 + i * 3.800}h${i === 7 ? 4 : 8}`, '--d', 1.100))}</g>${box(5, -2.500, 2.200, 5, '--d')}${box(19, -2.500, 2.200, 5, '--d')}</g>`;
    return `
    ${line('M-34 62Q-6 74 34 66M234 62Q206 74 166 66', '--d', 1.400)}${sheet(-26, 69, 4)}${sheet(4, 71, -3)}${sheet(168, 70, 4)}${sheet(198, 69, -4)}
    ${mirrored(`${box(36, 20, 15, 150, '--a')}${box(46, 20, 5, 150, '--d')}${box(28, 160, 32, 10, '--d')}${each(4, (i) => line(`M40 ${46 + i * 30}v14`, '--d', 1))}<circle cx="42" cy="32" r="2.600" fill="var(--g)"/>${path('M51 76L66 62H51z', '--d')}`)}
    ${box(26, 8, 148, 17, '--a')}${box(26, 20, 148, 5, '--d')}${box(26, 8, 148, 3.400, '--g')}${box(51, 54, 98, 12, '--a')}${box(51, 62, 98, 4, '--d')}
    ${path('M90 25H110V78H90z', '--m')}${each(7, (i) => line(`M90 ${30 + i * 7}l20 4`, '--d', 2))}${box(84, 76, 32, 9, '--d')}${line('M104 80L158 72', '--d', 5)}<circle cx="160" cy="71.500" r="4.600" fill="var(--g)"/>
    <circle cx="100" cy="30" r="23.400" fill="var(--g)"/><circle cx="100" cy="30" r="21" fill="var(--a)"/>${sheet(86, 12.500, 2)}`;
  },

  // The door of a home, and a light is on.
  'with-you': () => `
    ${path('M-12 62L100 -8L212 62z', '--d')}${path('M-2 60H202V170H148V92H52V170H-2z', '--a')}${each(7, (i) => `${line(`M-2 ${74 + i * 14}H52`, '--d', 0.900)}${line(`M148 ${74 + i * 14}H202`, '--d', 0.900)}`)}${path('M-16 62L100 -11L216 62L212 68L100 -1L-12 68z', '--m')}
    <linearGradient id="gate-home" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffdf9a" stop-opacity=".66"/><stop offset="1" stop-color="#ffdf9a" stop-opacity="0"/></linearGradient><path d="M58 98H142V170H58z" fill="url(#gate-home)"/>
    ${box(46, 86, 108, 8, '--l')}${box(46, 86, 9, 84, '--l')}${box(145, 86, 9, 84, '--l')}${path('M58 96L30 90V176L58 170z', '--m')}${line('M52 102L36 99V128L52 130zM52 138L36 137V164L52 162z', '--d', 1.400)}<circle cx="35" cy="133" r="2.200" fill="var(--g)"/>
    ${each(2, (i) => { const x = i ? 164 : 4; return `<circle cx="${x + 14}" cy="116" r="25" fill="var(--g)" opacity=".2"/>${box(x - 2, 98, 30, 34, '--l')}${box(x + 1, 101, 24, 28, '--g')}${box(x + 12, 101, 2, 28, '--l')}${box(x + 1, 113, 24, 2, '--l')}${i ? path('M168 129v-7h4v-3h5v10z', '--a') : path('M8 129c0 -6 8 -6 8 0z', '--a')}`; })}
    ${box(160, 26, 15, 30, '--d')}${box(157, 22, 21, 6, '--m')}
    ${token('letterheart', 100, 46, 23)}`,

  // The city: twelve kinds of stones under its walls, a pearl for each gate, and the doors are never shut.
  come: () => {
    const stones = ['#6f9f5b', '#2f6fb5', '#9db7c9', '#2b9a69', '#c8653b', '#b23a3a', '#d9b93a', '#58b3ad', '#e0a236', '#8bb046', '#5b50aa', '#8c4ea2'];
    const lamb = drawn().get('lamb')!;
    const [x, y, w] = lamb.box;
    const scale = 26 / w;
    const rows = (from: number, at: number) => each(6, (i) => `<rect x="${at + (i % 3) * 15}" y="${150 + (i > 2 ? 10 : 0)}" width="14" height="9" rx="1.500" fill="${stones[from + i]}"/>`);
    return `
    ${each(16, (i) => `<path d="M100 34L${(100 + 150 * Math.cos((i * Math.PI) / 8 + 0.1)).toFixed(1)} ${(34 + 150 * Math.sin((i * Math.PI) / 8 + 0.1)).toFixed(1)}" stroke="#fffdf0" stroke-width="3" opacity=".5"/>`)}
    ${mirrored(`${path('M2 150V48H47V150z', '--l')}${box(39, 48, 8, 102, '--m')}${teeth(2, 48, 4, 7.4, 8, '--l')}${box(2, 60, 45, 3, '--g')}${path('M50 170V96L70 80V170z', '--g')}${line('M55.500 100V160M63 94V164', '--l', 1.6)}${each(6, (i) => `<rect x="${9 + (i % 3) * 11}" y="${74 + Math.floor(i / 3) * 34}" width="7" height="17" rx="3.500" fill="var(--${i % 2 ? 'm' : 'g'})"/>`)}`)}
    ${rows(0, 2)}${rows(6, 154)}
    <path d="M50 118C50 52 150 52 150 118" fill="none" stroke="var(--l)" stroke-width="14"/><path d="M57.500 120C57.500 63 142.500 63 142.500 120" fill="none" stroke="var(--g)" stroke-width="2.400"/>
    ${each(12, (i) => { const a = Math.PI * (1 - (i + 0.5) / 12); const [cx, cy] = [(100 + 50 * Math.cos(a)).toFixed(1), (115 - 46.5 * Math.sin(a)).toFixed(1)]; return `<circle cx="${cx}" cy="${cy}" r="5" fill="var(--m)"/><circle cx="${cx}" cy="${cy}" r="4.300" fill="#fff"/>`; })}
    <circle cx="100" cy="36" r="24" fill="#fffdf0"/><circle cx="100" cy="36" r="20.500" fill="var(--g)"/><g transform="translate(${100 - 13 - x * scale} ${28 - y * scale}) scale(${scale})">${lamb.inside}</g>`;
  },
};

/** `cover` is where the drawing of the period's cover is; the years between the testaments have none. */
export const gateSvg = (id: string, cover: string | null): string => (GATES[id]?.(cover ?? '') ?? '').replace(/\n\s+/g, '');
