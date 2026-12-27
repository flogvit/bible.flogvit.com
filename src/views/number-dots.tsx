// As many dots as the number says, one of them gold (docs/claude/farge-og-omslag.md).
// 1 to 12 have a pattern each. From 13 the dots lie as the seeds of a sunflower,
// dot i at the radius √(i + ½) and the angle i · 137.5°. Every number is the
// beginning of the same spiral, so the page holds it once, in groups of ten and
// a hundred that `DotSymbols` defines, and a number is made of those and the few
// dots that are left. Beyond a thousand they would only be a grey disc.

type Point = readonly [x: number, y: number];

export const MOST_DOTS = 999;

const ring = (n: number, r: number, from = -90): Point[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((from + (i * 360) / n) * Math.PI) / 180;
    return [r * Math.cos(a), r * Math.sin(a)] as const;
  });

/** The patterns in a square from -26 to 26: radius of a dot, and the dots, the gold one first. */
const PATTERNS: [r: number, points: Point[]][] = [
  [9, [[0, 0]]],
  [6.6, [[-9.4, 0], [9.4, 0]]],
  [6.2, ring(3, 11.4)],
  [5.8, [[-8.6, -8.6], [8.6, -8.6], [-8.6, 8.6], [8.6, 8.6]]],
  [5.3, ring(5, 14.6)],
  [5, ring(6, 15.6)],
  [5, [[0, 0], ...ring(6, 16.6)]],
  [4.7, ring(8, 17.7, -112.5)],
  [4.6, [-13.5, 0, 13.5].flatMap((y) => [-13.5, 0, 13.5].map((x) => [x, y] as const))],
  [4.3, [[0, -16.1], [-6, -5.7], [6, -5.7], [-12, 4.7], [0, 4.7], [12, 4.7], [-17.9, 15.1], [-6, 15.1], [6, 15.1], [17.9, 15.1]]],
  [4.2, [...ring(3, 6.8), ...ring(8, 19.3, -112.5)]],
  [4.2, [[5.5, -5.5], [5.5, 5.5], [-5.5, 5.5], [-5.5, -5.5], ...ring(8, 19.8, -112.5)]],
];

/** Ten units are one: whole numbers in the path are precise enough. */
const UNIT = 10;
const DOT = 0.58 * UNIT;

function spiral(from: number, to: number): string {
  let d = '';
  for (let i = from; i < to; i++) {
    const r = Math.sqrt(i + 0.5) * UNIT;
    const a = (i * 137.5 * Math.PI) / 180;
    d += `M${Math.round(r * Math.cos(a))} ${Math.round(r * Math.sin(a))}h0`;
  }
  return d;
}

/** The groups the numbers are made of, once on the page. */
export function DotSymbols() {
  const upTo = Math.ceil(MOST_DOTS / 10);
  return (
    <svg class="dot-symbols" aria-hidden="true">
      <defs>
        {Array.from({ length: upTo }, (_, t) => <path id={`t${t}`} d={spiral(t * 10, t * 10 + 10)} />)}
        {Array.from({ length: 9 }, (_, h) => (
          <g id={`h${h + 1}`}>
            {h > 0 && <use href={`#h${h}`} />}
            {Array.from({ length: 10 }, (_, t) => <use href={`#t${h * 10 + t}`} />)}
          </g>
        ))}
      </defs>
    </svg>
  );
}

export function NumberDots({ n }: { n: number }) {
  if (n < 1 || n > MOST_DOTS) return null;
  const pattern = PATTERNS[n - 1];
  if (pattern) {
    const [r, points] = pattern;
    return (
      <svg class="dots" viewBox="-26 -26 52 52" aria-hidden="true">
        {points.map(([x, y], i) => <circle cx={x.toFixed(1)} cy={y.toFixed(1)} r={r} class={i === 0 ? 'is-gold' : undefined} />)}
      </svg>
    );
  }
  const half = Math.ceil(Math.sqrt(n) * UNIT + DOT);
  const hundreds = Math.floor(n / 100);
  const tens = Math.floor(n / 10);
  return (
    <svg class="dots" viewBox={`${-half} ${-half} ${2 * half} ${2 * half}`} aria-hidden="true">
      <g stroke-width={2 * DOT}>
        {hundreds > 0 && <use href={`#h${hundreds}`} />}
        {Array.from({ length: tens - hundreds * 10 }, (_, i) => <use href={`#t${hundreds * 10 + i}`} />)}
        {n % 10 > 0 && <path d={spiral(tens * 10, n)} />}
      </g>
      <circle cx={Math.round(Math.sqrt(0.5) * UNIT)} cy="0" r={DOT} class="is-gold" />
    </svg>
  );
}
