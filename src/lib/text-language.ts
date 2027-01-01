// Which of the site's languages a text is written in, from the small words that are in every
// sentence. Nobody is asked when they send in a manuscript (#647), so the text says it itself.

import { LOCALES, type Locale } from './i18n.ts';

/** The commonest words of each. Bokmål and Nynorsk, Swedish and Norwegian are told apart by those they do not share. */
const SMALL_WORDS: Record<Locale, string> = {
  en: 'the and of to is that it for was not with are this his you we be he from but',
  nb: 'og det er ikke jeg som en å på til har hva av med vi hun fra være noe de seg han den blir',
  nn: 'og det er ikkje eg som ein å på til har kva av med vi ho frå vere noko dei seg han den blir',
  sv: 'och det är inte jag som en att på till har vad av med vi hon från vara något de sig han den blir',
  fr: 'le la les des est que dans pour une qui pas et il nous au du ce ne sur avec',
  es: 'el la los que de en por con una no es para y se su del nos las lo como',
  fi: 'ja on ei se hän että oli mutta joka kun niin me hänen ovat myös mitä kuin sen jos tämä',
  de: 'der die das und ist nicht ich ein zu den mit von es wir auf für sich er sie dem',
};
const WORDS = LOCALES.map((locale) => [locale, new Set(SMALL_WORDS[locale].split(' '))] as const);
/** With fewer of them it is a guess. */
const LEAST = 4;

export function languageOf(text: string): Locale | null {
  const words = text.toLowerCase().match(/\p{L}+/gu) ?? [];
  const [first, second] = WORDS
    .map(([locale, small]) => ({ locale, n: words.filter((word) => small.has(word)).length }))
    .sort((a, b) => b.n - a.n);
  return first!.n >= LEAST && first!.n > second!.n ? first!.locale : null;
}
