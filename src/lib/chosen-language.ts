// A reader who has chosen a language gets the page in it, also when a bookmark, a
// shared link or a search result points to another (#452). With no choice the
// address decides, as I18N.md §2 says: a crawler and a new reader have none.

import type { Context, MiddlewareHandler } from 'hono';
import { getCookie } from 'hono/cookie';
import { HOW_ARE_YOU_PATH } from './how-are-you.ts';
import { chosenLocale, href, isLocale, negotiateLocale, type Locale } from './i18n.ts';
import { SESSION_COOKIE, type AppEnv } from './session.ts';
import { languageScopedPaths, localesForPath } from './sitemap-paths.ts';
import { CONFESSIONS_PATH } from './confessions-path.ts';
import { WORDS_PATH } from './words-path.ts';

/** The language chosen, by the account for a signed-in reader and else by the cookie. */
function chosenBy(c: Context<AppEnv>): Locale | null {
  const user = c.get('user');
  return user ? chosenLocale(user.prefs) : cookieLocale(c);
}

function cookieLocale(c: Context<AppEnv>): Locale | null {
  try {
    return chosenLocale(JSON.parse(getCookie(c, 'fv-prefs') ?? 'null') as Record<string, unknown> | null);
  } catch {
    return null;
  }
}

/** The language of an address without one: the choice, then the browser's. */
export function localeWithoutAddress(c: Context<AppEnv>): Locale {
  return chosenBy(c) ?? negotiateLocale(null, c.req.header('accept-language'));
}

/** A page the reader goes to: not a file, a fetch of ours or the frame beside the settings. */
function isPageVisit(c: Context<AppEnv>): boolean {
  if (c.req.method !== 'GET' || c.req.header('sec-fetch-dest') === 'iframe') return false;
  return c.req.header('sec-fetch-mode') === 'navigate' || (c.req.header('accept') ?? '').includes('text/html');
}

/**
 * Stands twice in app.ts: before the page cache for a reader without a session,
 * whose cookie is all there is, and after the session for one who has it.
 */
export const followChosenLanguage = (who: 'anonymous' | 'signed-in'): MiddlewareHandler<AppEnv> => async (c, next) => {
  const session = getCookie(c, SESSION_COOKIE) !== undefined;
  if (session !== (who === 'signed-in') || !isPageVisit(c)) return next();
  const url = new URL(c.req.url);
  const [, inAddress, rest] = /^\/([a-z]{2})(\/.*)?$/.exec(url.pathname) ?? [];
  if (!isLocale(inAddress)) return next();
  const chosen = chosenBy(c);
  if (!chosen || chosen === inAddress) return next();
  // A page that is not in the chosen language is shown in the one it has.
  if ((rest?.startsWith('/lesetekster/') || rest?.startsWith(WORDS_PATH) || rest?.startsWith(CONFESSIONS_PATH) || rest === HOW_ARE_YOU_PATH) && !localesForPath(rest, await languageScopedPaths()).includes(chosen)) return next();
  c.header('Cache-Control', 'private, no-store');
  c.header('Vary', 'Cookie');
  return c.redirect(href(chosen, rest && rest !== '/' ? rest : '/') + url.search, 302);
};
