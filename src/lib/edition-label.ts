import type { BibleEdition } from './bible.ts';

/**
 * What an edition is called where the reader chooses one. The name stands in the
 * edition's OWN language («Open Source Norsk Bokmål»), because that is what it is
 * called; it is not translated. The abbreviation is there because the reader sees
 * it in shared links.
 */
export const editionLabel = (e: Pick<BibleEdition, 'name_native' | 'abbreviation'>): string =>
  e.abbreviation ? `${e.name_native} (${e.abbreviation})` : e.name_native;
