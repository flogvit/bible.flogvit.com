// Where the confessions are. A file of its own: the menu is on every page, and must not bring the database with it.
import type { Locale } from './i18n.ts';

/** The confessions of the churches (#668). */
export const CONFESSIONS_PATH = '/bekjennelser';
/** Two or more of them side by side, subject by subject. */
export const SIDE_BY_SIDE_PATH = `${CONFESSIONS_PATH}/side-om-side`;
/** What all of them say about one subject (#676). */
export const subjectPath = (subject: string) => `${CONFESSIONS_PATH}/om/${subject}`;
/** The languages that have them in the menu; `test/confessions.test.ts` says when one is missing here. */
export const CONFESSIONS_LOCALES: readonly Locale[] = ['en', 'nb', 'nn'];
