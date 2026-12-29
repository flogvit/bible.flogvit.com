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
