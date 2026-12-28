// The names in the figures (#409), as the chapter has them. The person pages have
// one name for each person, in Norwegian and English; the text now and then uses
// another («Ussia» is Asarja), and the camp and the ages are read beside a text in
// the reader's own language.
import type { Locale } from './i18n.ts';
import { faceName, type PersonRow } from './study-lists.ts';

const NORWEGIAN: Record<string, string> = { enok: 'Henok', metusalem: 'Metusjalah', menakem: 'Menahem', asarja: 'Ussia' };

const IDS = ['goliat', 'adam', 'set', 'enosj', 'kenan', 'mahalalel', 'jared', 'enok', 'metusalem', 'lamek-metusalems-sonn', 'noah',
  'dan', 'asjer', 'naftali', 'ruben', 'simeon-leas-sonn', 'gad-silpas-sonn', 'efraim-josefs-sonn', 'manasse-josefs-sonn', 'benjamin', 'juda', 'jissakar', 'sebulon',
  'merari-levis-sonn', 'kehat', 'gersjon', 'moses', 'aron'];
const named = (names: string): Record<string, string> => Object.fromEntries(names.split(' ').map((name, i) => [IDS[i]!, name]));

const NAMES: Partial<Record<Locale, Record<string, string>>> = {
  nb: NORWEGIAN,
  nn: NORWEGIAN,
  en: { asarja: 'Uzziah' },
  sv: named('Goljat Adam Set Enosh Kenan Mahalalel Jered Henok Metushela Lemek Noa Dan Asher Naftali Ruben Simeon Gad Efraim Manasse Benjamin Juda Isaskar Sebulon Merari Kehat Gershon Mose Aron'),
  fr: named('Goliath Adam Seth Énosch Kénan Mahalaléel Yéred Hénoc Mathusalem Lémek Noé Dan Aser Nephthali Ruben Siméon Gad Éphraïm Manassé Benjamin Juda Issacar Zabulon Merari Qehath Guershon Moïse Aaron'),
  es: named('Goliat Adán Set Enós Cainán Mahalaleel Jared Enoc Matusalén Lamec Noé Dan Aser Neftalí Rubén Simeón Gad Efraín Manasés Benjamín Judá Isacar Zabulón Merari Coat Gersón Moisés Aarón'),
  fi: named('Goljat Aadam Set Enos Kenan Mahalalel Jered Henok Metuselah Lemek Nooa Dan Asser Naftali Ruuben Simeon Gad Efraim Manasse Benjamin Juuda Isaskar Sebulon Merari Kehat Gerson Mooses Aaron'),
  de: named('Goliat Adam Set Enosch Kenan Mahalalel Jered Henoch Metuschelach Lamech Noah Dan Ascher Naftali Ruben Simeon Gad Efraim Manasse Benjamin Juda Issachar Sebulon Merari Kehat Gerschon Mose Aaron'),
};

/** Matthew 1:11 has Jojakin under his other name. */
const IN_MATTHEW: Record<string, [norwegian: string, english: string]> = { jojakin: ['Jekonja', 'Jeconiah'] };

export function nameInFigure({ id, name }: Pick<PersonRow, 'id' | 'name'>, locale: Locale, matthew = false): string {
  const own = matthew ? IN_MATTHEW[id]?.[locale === 'nb' || locale === 'nn' ? 0 : 1] : undefined;
  return own ?? NAMES[locale]?.[id] ?? (id === 'asarja' ? 'Uzziah' : faceName(name));
}
