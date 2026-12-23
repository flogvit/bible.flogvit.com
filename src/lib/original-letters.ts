// Greek and Hebrew words written with our letters (#331): «agape» finds ἀγάπη
// and «shalom» finds שָׁלוֹם. Both sides are folded to the same rough key, so the
// usual spellings meet: agape/agapē, charis/karis, hesed/chesed.

const GREEK: Record<string, string> = {
  α: 'a', β: 'b', γ: 'g', δ: 'd', ε: 'e', ζ: 'z', η: 'e', θ: 't', ι: 'i', κ: 'k', λ: 'l', μ: 'm', ν: 'n',
  ξ: 'ks', ο: 'o', π: 'p', ρ: 'r', σ: 's', ς: 's', τ: 't', υ: 'u', φ: 'f', χ: 'k', ψ: 'ps', ω: 'o',
};

const HEBREW: Record<string, string> = {
  א: '', ב: 'b', ג: 'g', ד: 'd', ה: 'h', ו: 'v', ז: 'z', ח: 'h', ט: 't', י: 'i', כ: 'k', ך: 'k', ל: 'l', מ: 'm', ם: 'm',
  נ: 'n', ן: 'n', ס: 's', ע: '', פ: 'p', ף: 'p', צ: 'z', ץ: 'z', ק: 'k', ר: 'r', ש: 'S', ת: 't',
  '\u05B1': 'e', '\u05B2': 'a', '\u05B3': 'o', '\u05B4': 'i', '\u05B5': 'e', '\u05B6': 'e', '\u05B7': 'a',
  '\u05B8': 'a', '\u05B9': 'o', '\u05BA': 'o', '\u05BB': 'u',
};

const single = (s: string) => s.replace(/(.)\1+/g, '$1');
const plain = (s: string) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();

/** Greek without accents and breathings, one form of sigma. */
export const plainGreek = (word: string) => plain(word).replace(/ς/g, 'σ');

export function greekKey(word: string): string {
  const letters = plainGreek(word).replace(/ου/g, 'υ').replace(/γ(?=[γκχξ])/g, 'ν');
  return single([...letters].map((c) => GREEK[c] ?? '').join(''));
}

/** Our letters to the key `greekKey()` gives the Greek word. */
export function latinAsGreek(word: string): string {
  return single(
    plain(word)
      .replace(/ph/g, 'f').replace(/th/g, 't').replace(/[ck]h/g, 'k').replace(/[cq]/g, 'k').replace(/x/g, 'ks')
      .replace(/ou|y/g, 'u').replace(/j/g, 'i').replace(/w/g, 'o').replace(/h/g, ''),
  );
}

export function hebrewKey(word: string): string {
  const s = word
    .normalize('NFD')
    .replace(/[\u0591-\u05AF\u05BD\u05BF\u05C0\u05C3-\u05C6]/g, '') // accents and punctuation
    .replace(/ו\u05BC(?![\u05B0-\u05BB])/g, '\u05BB') // shureq is u
    .replace(/ו(?=[\u05B9\u05BA])/g, '') // the holding letter of a long o
    .replace(/([\u05B4-\u05B6])י(?![\u05B0-\u05BC])/g, '$1') // and of a long i or e
    .replace(/ש([\u05B0-\u05BC]*)\u05C2/g, 'ס$1') // sin
    .replace(/ח\u05B7$/, '\u05B7ח') // ruah, not ruha
    .replace(/^(.\u05BC?)\u05B0/, '$1\u05B6') // berit, sheol: the first shva is heard
    .replace(/ה$/, '');
  return single([...s].map((c) => HEBREW[c] ?? '').join(''));
}

// Letters that can be silent, a vowel, or left out by us, so they do not narrow anything.
const SOFT = 'אבהוחיע';
const HARD = Object.keys(HEBREW).filter((c) => c >= 'א' && !SOFT.includes(c));

/**
 * A pattern for the database that keeps the Hebrew words with the firm
 * consonants of a word in our letters, and lets `latinIsHebrew()` do the rest.
 * Null when nothing firm is left to look for.
 */
export function hebrewPattern(word: string): string | null {
  const firm = [...latinAsHebrew(word)].map((c) => HARD.filter((h) => HEBREW[h] === c).join('')).filter(Boolean);
  // Sin is written with the letter of shin.
  const classes = firm.map((letters) => (letters.includes('ס') ? `${letters}ש` : letters));
  const other = `[^${HARD.join('')}]*`;
  return firm.length ? `^${other}${classes.map((c) => `[${c}]+${other}`).join('')}$` : null;
}

/** Whether a word in our letters is the Hebrew word with this key. Our v is both ו and ב. */
export const latinIsHebrew = (word: string) => {
  const key = new RegExp(`^${latinAsHebrew(word).replace(/v/g, '[vb]')}$`);
  return (hebrew: string) => key.test(hebrew);
};

/** Our letters to the key `hebrewKey()` gives the Hebrew word. */
function latinAsHebrew(word: string): string {
  return single(
    plain(word)
      .replace(/sh|sj|sch/g, 'S').replace(/kh/g, 'k').replace(/ch/g, 'h').replace(/t[sz]/g, 'z').replace(/th/g, 't')
      .replace(/ph|f/g, 'p').replace(/w/g, 'v').replace(/[cq]/g, 'k').replace(/[yj]/g, 'i').replace(/ii/g, 'i')
      .replace(/h$/, (h) => (/[aeo]h$/.test(word) && !/(ua|ia)h$/.test(word) ? '' : h)),
  );
}
