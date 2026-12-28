// How a text is written in the search index of the apps' packs (#406). The same
// letters are the same as in the database (utf8mb4_danish_ci): «jesus» finds
// «Jesús», and å, æ and ø are letters of their own. The apps fold the query with
// the same rules; `search-fold.fixture.json` keeps the two alike.

/** Marks that do not make another letter: accents, Hebrew points, Arabic vowels. */
const MARKS = /[\u0300-\u036F\u0591-\u05BD\u05BF\u05C1\u05C2\u05C4\u05C5\u05C7\u064B-\u065F\u0670]/g;
/** Swedish and German write æ and ø otherwise. */
const NORDIC: Record<string, string> = { ä: 'æ', ö: 'ø', å: 'å' };
/** Scripts without a space between words, or with prefixes written on to them: every letter is a word there. */
const LETTERWISE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Hebrew}\p{Script=Arabic}\p{Script=Syriac}]/gu;

export function searchFold(text: string): string {
  return text
    .normalize('NFC')
    .toLowerCase()
    .split(/([åäö])/)
    .map((part) => NORDIC[part] ?? part.normalize('NFD').replace(MARKS, '').normalize('NFC'))
    .join('')
    .replace(LETTERWISE, ' $& ')
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, ' ')
    .trim();
}
