// The edition the reader has chosen (#182). The interface language only decides
// the edition when the reader has not chosen one: OSEN chosen on an nb
// interface is OSEN, on every surface that shows Bible text.
//
// The choice is the product preference `bible.edition` (portal/PREFS.md), which
// the settings page writes to the family cookie `fv-prefs` and, for a logged-in
// reader, to the account in konto. It is read here and nowhere else, from the
// request in `contextStorage()`, so the default getter
// (`defaultBibleForLanguage`) and the microcache's key read the same value.

import { getContext } from 'hono/context-storage';
import { IMPORTED_BIBLES } from './editions.ts';
import { isLocale, LANG_PREF } from './i18n.ts';
import type { AppEnv } from './session.ts';

export const EDITION_PREF = 'bible.edition';

/** Legacy ids still found in old settings (bible.ts `normalizeBibleId`). */
const LEGACY: Record<string, string> = { osnb2: 'osnb', osnn1: 'osnn' };

/**
 * The chosen edition in a `fv-prefs` cookie value, or undefined when there is
 * none or it is not an edition we serve. An uploaded edition of the reader's own
 * (`user:<id>`) lives only in the browser and is never here.
 */
export function chosenEditionFrom(prefsCookie: string | undefined): string | undefined {
  return editionIn(parsePrefs(prefsCookie)[EDITION_PREF]);
}

/** A `bible.edition` value as an edition we serve, or undefined ('' = none). */
function editionIn(raw: unknown): string | undefined {
  if (typeof raw !== 'string') return undefined;
  const id = LEGACY[raw] ?? raw;
  return (IMPORTED_BIBLES as readonly string[]).includes(id) ? id : undefined;
}

function parsePrefs(prefsCookie: string | undefined): Record<string, unknown> {
  if (!prefsCookie) return {};
  try {
    const prefs: unknown = JSON.parse(decodeURIComponent(prefsCookie));
    return prefs && typeof prefs === 'object' ? (prefs as Record<string, unknown>) : {};
  } catch {
    return {};
  }
}

/** The `fv-prefs` value in a Cookie header. */
export function prefsCookieIn(cookieHeader: string | undefined): string | undefined {
  return cookieHeader?.match(/(?:^|;\s*)fv-prefs=([^;]+)/)?.[1];
}

/**
 * The chosen edition for the request being served; undefined outside a request.
 * For a logged-in reader the account is the truth (PREFS.md), with or without
 * plus: a choice made on another device counts here at once. The cookie decides
 * only when the account has made no choice.
 */
export function currentChosenEdition(): string | undefined {
  let c;
  try {
    c = getContext<AppEnv>();
  } catch {
    // getContext() throws outside a request (scripts, the MCP server).
    return undefined;
  }
  const account = c.var.user?.prefs;
  if (account && EDITION_PREF in account) return editionIn(account[EDITION_PREF]);
  return chosenEditionFrom(prefsCookieIn(c.req.header('cookie')));
}

/**
 * The choices in this browser's cookie that the account has not got, to be
 * saved there: a reader who chose before the account could keep it (#182) still
 * has it only on this device. null when there is nothing to save. ''
 * ("follow the interface language", "follow the account") is a choice.
 */
export function cookieChoicesForAccount(
  cookieHeader: string | undefined,
  accountPrefs: Record<string, string>,
): Record<string, string> | null {
  const prefs = parsePrefs(prefsCookieIn(cookieHeader));
  const out: Record<string, string> = {};
  const edition = prefs[EDITION_PREF] === '' ? '' : editionIn(prefs[EDITION_PREF]);
  if (edition !== undefined && !(EDITION_PREF in accountPrefs)) out[EDITION_PREF] = edition;
  const lang = prefs[LANG_PREF];
  if (typeof lang === 'string' && (lang === '' || isLocale(lang)) && !(LANG_PREF in accountPrefs)) out[LANG_PREF] = lang;
  return Object.keys(out).length ? out : null;
}

/**
 * The Set-Cookie line that brings the account's choices into this browser's
 * `fv-prefs`, or null when the cookie already says the same. A product choice
 * the account has not made is left as it is; a `lang` the account has not got is
 * taken out, for konto used to write Bokmål there for everyone (#452). Keeps
 * every other key in the cookie.
 */
export function refreshedPrefsCookie(
  cookieHeader: string | undefined,
  accountPrefs: Record<string, string>,
  hostname: string,
): string | null {
  const prefs = parsePrefs(prefsCookieIn(cookieHeader));
  const before = JSON.stringify(prefs);
  for (const key of [EDITION_PREF, LANG_PREF, 'lang']) if (key in accountPrefs) prefs[key] = accountPrefs[key];
  if (!('lang' in accountPrefs)) delete prefs.lang;
  if (JSON.stringify(prefs) === before) return null;
  // The family cookie lives on .flogvit.com (PREFS.md); on localhost it is host-only.
  const family = hostname === 'flogvit.com' || hostname.endsWith('.flogvit.com');
  return (
    `fv-prefs=${encodeURIComponent(JSON.stringify(prefs))}; Path=/; Max-Age=31536000; SameSite=Lax` +
    (family ? '; Domain=.flogvit.com; Secure' : '')
  );
}
