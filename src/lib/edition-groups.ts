// The editions by language (#337, #353): the same list where the reader picks one
// on the chapter page, in the settings, among the editions and under Offline.

import type { BibleEdition } from './bible.ts';
import { OWN_EDITIONS } from './editions.ts';
import { langName, type Locale, type Translator } from './i18n.ts';

/** Our own editions go by the name of their language; it is the same in every interface. */
export const OWN_NAMES: Record<string, string> = { osnb: 'Bokmål', osnn: 'Nynorsk', osen: 'English', oses: 'Español', ossv: 'Svenska', osfi: 'Suomi', osfr: 'Français', osde: 'Deutsch', segond_1910: 'Segond 1910' };

/** The languages a reader of this interface reads: Norwegian readers get both forms. */
export const languagesOf = (locale: Locale): readonly string[] => (locale === 'nb' || locale === 'nn' ? [locale, 'nb', 'nn', 'no'] : [locale]);

export const editionLanguage = (e: BibleEdition): string => e.lang_iso639_1 || e.lang_iso639_3 || '';

export interface EditionGroup {
  /** Empty for the reader's own languages, which stand together and first. */
  code: string;
  name: string;
  own: boolean;
  editions: BibleEdition[];
}

const capitalized = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

const isOurs = (e: BibleEdition) => (OWN_EDITIONS as readonly string[]).includes(e.id);

/** The reader's own languages first, then the language with the most editions; in every language our own edition is first. */
export function editionGroups(editions: BibleEdition[], locale: Locale, t: Translator): EditionGroup[] {
  const ownLanguages = languagesOf(locale);
  // Our own editions before older ones, and the language of the page before the other form.
  const rank = (e: BibleEdition) => ownLanguages.indexOf(editionLanguage(e)) + (isOurs(e) ? 0 : ownLanguages.length);
  const own = editions.filter((e) => ownLanguages.includes(editionLanguage(e))).sort((a, b) => rank(a) - rank(b));
  const others = Map.groupBy(editions.filter((e) => !own.includes(e)), editionLanguage);
  const groups = [...others].map(([code, list]) => ({ code, name: capitalized(langName(t, code)), own: false, editions: list.sort((a, b) => Number(isOurs(b)) - Number(isOurs(a))) }));
  groups.sort((a, b) => b.editions.length - a.editions.length || a.name.localeCompare(b.name));
  return own.length > 0 ? [{ code: '', name: capitalized(langName(t, ownLanguages.includes('no') ? 'no' : locale)), own: true, editions: own }, ...groups] : groups;
}
