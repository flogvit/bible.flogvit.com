// Where the Bible dictionary is. A file of its own: the menu is on every page, and must not bring the database with it.
import type { Locale } from './i18n.ts';

/** The Bible dictionary (#614); the articles are below it. */
export const WORDS_PATH = '/viktige-ord';
/** The languages that have the dictionary in the menu. The list answers 404 in the others; `test/dictionary.test.ts` says when one is missing here. */
export const WORDS_LOCALES: readonly Locale[] = ['nb', 'nn'];
