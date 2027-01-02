// The letters Hebrew was written with in the time of the kings, before the ones it has today: as strokes of a pen, since
// few devices have a font for them. Each is drawn here after the inscriptions of that time (the tunnel of Siloam, the
// letters from Lachish, the silver scrolls). On the road the book came (docs/claude/book-road.md).

/** In a field that is 10 wide and 10 high; a tail can go below it. */
const LETTERS: Record<string, string> = {
  א: 'M9 2.2L1.2 5.2L9.2 7.4M6.8.4Q6.6 5 5.8 10',
  ב: 'M6.9.8L2.5 3.7L7.1 4.7M6.9.8Q7.9 5.6 6.5 8.2Q5.1 9.9 1.9 9.1',
  ד: 'M7.3.9L2.2 4.9L7.3 6M7.3.9Q7.6 4.6 7.1 8.6',
  ה: 'M7.5.7Q7.5 5 6.5 10M7.5.9L1.9 2.5M7.3 3.5L2 5.1M7 6.1L2.2 7.6',
  ו: 'M2.3.9Q2.5 4.5 7 3.9M7.8.6Q7.3 5 6 10',
  ח: 'M2.6 1.4L2.2 9.9M7.9.7L7.1 9.7M2.5 2.4L7.8 1.7M2.4 5.4L7.5 4.7M2.3 8.4L7.3 7.7',
  י: 'M2.3 3.1L7.5 1.1Q7 5.4 5.7 8.5L8.6 9.3M7.1 4.3L2.9 5.9',
  ל: 'M4.4-.6Q3.1 4.4 3.2 7.4Q3.6 10 7.6 7.5',
  מ: 'M1 4.4L2.4 1.7L3.8 4.1L5.3 1.3L7.1 3.9Q8 7.4 5.9 11.6',
  נ: 'M1.9 4.1L3.7 1.1L6.5 4Q7.5 7.4 5.4 11.4',
  ע: 'M5 2.2C7.2 2.1 8 3.7 7.9 5.1C7.8 6.9 6.5 7.9 4.9 7.8C3.1 7.7 2.1 6.4 2.2 4.9C2.3 3.3 3.3 2.3 5 2.2z',
  צ: 'M2.6.9Q2.9 5 2.2 10M2.8 3.3L5.7 1.4L5.5 5.1L8.6 3.4L8 7.7',
  ק: 'M5 .4C7.1.4 7.9 1.7 7.8 3C7.7 4.7 6.6 5.6 5 5.5C3.3 5.4 2.3 4.4 2.4 2.9C2.5 1.3 3.4.4 5 .4zM5.2.4Q5.3 6 4.7 11.4',
  ר: 'M7.3.9L2.5 3.7L7.2 5M7.3.9Q7.7 6 6.5 11.2',
  ש: 'M.9 2L2.9 7.4L5 3.1L7 7.5L9.3 1.9',
};
/** The forms at the end of a word came later. */
const ENDS: Record<string, string> = { ך: 'כ', ם: 'מ', ן: 'נ', ף: 'פ', ץ: 'צ' };
const WIDE = 10.6;

/** A word in square letters, without vowels, as strokes from right to left: each letter, and how wide the word is. */
export function oldWord(word: string): { letters: { d: string; x: number }[]; width: number } {
  const width = word.length * WIDE;
  return {
    width,
    letters: [...word].map((letter, i) => {
      const d = LETTERS[ENDS[letter] ?? letter];
      if (!d) throw new Error(`old-hebrew.ts has no «${letter}»`);
      return { d, x: width - (i + 1) * WIDE };
    }),
  };
}
