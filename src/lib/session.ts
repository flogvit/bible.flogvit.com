// Sesjonsvalidering mot den sentrale FLOGVIT-kontotjenesten (konto) — samme
// mønster som puzzles/lab/photosuite. Bibel eier ingen brukere selv:
// fv-session-cookien settes av konto på .flogvit.com (kanonisk domene er nå
// bible.flogvit.com), og hver request valideres her via kontoens session-API.
// I prod deler containerne docker-nettverk (http://konto:3020); lokalt kjører
// konto på localhost:3020. Alt er best-effort — feiler kallet, er man utlogget.

import type { Context, Next } from 'hono';
import { getContext } from 'hono/context-storage';
import { absoluteUrl } from './site-url.ts';
import { cookieChoiceForAccount, EDITION_PREF, refreshedPrefsCookie } from './edition-choice.ts';
import type { Locale } from './i18n.ts';

// Leses ved kall-tid så tester kan peke på en mock-server.
export function accountApiUrl(): string {
  return (
    process.env.ACCOUNT_API_URL ||
    (process.env.NODE_ENV === 'production' ? 'http://konto:3020' : 'http://localhost:3020')
  );
}

export const ACCOUNT_URL = process.env.ACCOUNT_URL || 'https://flogvit.com/konto/';

/**
 * konto's login page with the way back to `here`, an absolute address on this
 * site (flogvit-com-konto#62). konto only follows an https address on
 * flogvit.com or a subdomain. Only for a reader who is NOT logged in: one who
 * is, and arrives at konto with a return, is sent straight back.
 */
export const loginUrl = (here: string): string => `${ACCOUNT_URL}?return=${encodeURIComponent(here)}`;

/**
 * konto's login page with the way back to the page this request renders (its
 * absolute address with the query). Outside a request, the plain account page.
 */
export function loginUrlHere(): string {
  try {
    const url = new URL(getContext<AppEnv>().req.url);
    return loginUrl(absoluteUrl(decodeURI(url.pathname)) + url.search);
  } catch {
    return ACCOUNT_URL;
  }
}

// Kort timeout: en treg kontotjeneste skal ikke holde sidevisninger som
// uansett fungerer utlogget.
const TIMEOUT_MS = 2500;

// Navnet på kontoens sesjonscookie — brukes bare til å slippe API-kallet for
// anonyme besøkende. Selve cookien leses av konto; vi videresender rått.
const SESSION_COOKIE = 'fv-session';

/** This site's name in konto's service passes (`PASS_SERVICES`, flogvit-com#520). */
export const PASS = 'bible';

export interface SessionUser {
  id: number;
  email: string;
  displayName: string | null;
  verified: boolean;
  /**
   * Has what plus gives on this site: FLOGVIT.plus, or the pass for the Bible
   * alone (#414). Decided in `getCentralSession()` and nowhere else.
   */
  plus: boolean;
  /** Has it from the pass, not from FLOGVIT.plus. */
  onlyPass?: boolean;
  plusUntil: string | null;
  csrf: string;
  /** The account's family prefs (portal/PREFS.md), product keys included. */
  prefs: Record<string, string>;
}

// `locale` settes av språkmonteringen i app.ts (I18N.md §2) og leses av
// layoutProps()/tFor() — UI-locale, ikke innholdsspråk eller bibelutgave.
export type AppEnv = {
  Variables: {
    user: SessionUser | null;
    locale: Locale;
    /** An app asked with a token, and konto did not answer: we do not know who it is. */
    accountDown?: boolean;
  };
};

interface CentralSessionResponse {
  user?: {
    id: number;
    email: string;
    displayName: string | null;
    verified: boolean;
    plus: boolean;
    plusUntil: string | null;
    /** Service → the date its pass runs to; konto sends only those that count now. */
    passes?: Record<string, string>;
  } | null;
  csrf?: string;
  prefs?: Record<string, unknown> | null;
}

/** Only string values: the account's prefs come from another service. */
function stringPrefs(raw: Record<string, unknown> | null | undefined): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(raw ?? {})) if (typeof v === 'string') out[k] = v;
  return out;
}

/** `down`: konto did not answer, so whether the reader is signed in is not known. */
interface CentralSession {
  user: SessionUser | null;
  down: boolean;
}

async function getCentralSession(credentials: Record<string, string>): Promise<CentralSession> {
  try {
    const res = await fetch(`${accountApiUrl()}/api/auth/session`, {
      headers: credentials,
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    if (!res.ok) return { user: null, down: res.status !== 401 && res.status !== 403 };
    const data = (await res.json()) as CentralSessionResponse | null;
    const u = data?.user;
    if (!u) return { user: null, down: false };
    const pass = !!u.passes?.[PASS];
    const user = {
      id: u.id,
      email: u.email,
      displayName: u.displayName ?? null,
      verified: !!u.verified,
      plus: !!u.plus || pass,
      onlyPass: !u.plus && pass,
      plusUntil: u.plusUntil ?? null,
      csrf: data?.csrf || '',
      prefs: stringPrefs(data?.prefs),
    };
    return { user, down: false };
  } catch {
    return { user: null, down: true };
  }
}

// Ikke-HttpOnly markørcookie som speiler innloggings- og plus-status, slik at
// klient-øyer (sync.js) kan la være å kalle API-er som uansett gir 401/402.
// '1' = innlogget, '2' = innlogget med FLOGVIT.plus eller Bibel-passet. Innholdet er verdiløst
// for en angriper; selve sesjonen ligger i fv-session, og all gating skjer
// server-side.
const AUTH_MARKER = 'fv-auth';

/**
 * Who asks: the session cookie, or on `/api/*` an app's token (#414).
 *
 * The cookie wins when both are there, as in konto. A page is never rendered for
 * a token: page-cache.ts tells a signed-in reader by the cookie, so a page made
 * for a token would be kept and shown to others.
 */
function credentialsOf(c: Context<AppEnv>, cookieHeader: string): { cookie: string } | { authorization: string } | null {
  if (cookieHeader.includes(`${SESSION_COOKIE}=`)) return { cookie: cookieHeader };
  const authorization = c.req.header('authorization') ?? '';
  return c.req.path.startsWith('/api/') && /^Bearer \S+$/i.test(authorization) ? { authorization } : null;
}

/** Løser konto-sesjonen inn på c.var.user for hver request (null = anonym). */
export async function withSession(c: Context<AppEnv>, next: Next): Promise<void> {
  const cookieHeader = c.req.header('cookie') ?? '';
  const credentials = credentialsOf(c, cookieHeader);
  const { user, down } = credentials ? await getCentralSession(credentials) : { user: null, down: false };
  c.set('user', user);
  // The rest is about this browser's cookies, and an app has none.
  if (credentials && 'authorization' in credentials) {
    c.set('accountDown', down);
    return next();
  }
  const current = cookieHeader.match(new RegExp(`(?:^|;\\s*)${AUTH_MARKER}=([^;]+)`))?.[1] ?? null;
  const desired = user ? (user.plus ? '2' : '1') : null;
  if (desired && current !== desired) {
    c.header('Set-Cookie', `${AUTH_MARKER}=${desired}; Path=/; SameSite=Lax; Max-Age=2592000`, { append: true });
  } else if (!desired && current) {
    c.header('Set-Cookie', `${AUTH_MARKER}=; Path=/; SameSite=Lax; Max-Age=0`, { append: true });
  }
  // A choice only this browser has goes to the account first, once; then the
  // account's choice reaches this browser's cookie, so the settings page and
  // the offline reader show what the server shows (#182).
  const unsaved = user ? cookieChoiceForAccount(cookieHeader, user.prefs) : undefined;
  if (user && unsaved !== undefined && (await saveOnAccount(cookieHeader, user.csrf, { [EDITION_PREF]: unsaved }))) {
    user.prefs = { ...user.prefs, [EDITION_PREF]: unsaved };
  }
  const refreshed = user && refreshedPrefsCookie(cookieHeader, user.prefs, new URL(c.req.url).hostname);
  if (refreshed) c.header('Set-Cookie', refreshed, { append: true });
  await next();
}

/** PUT prefs to the account on the reader's behalf (their session cookie and CSRF token). True when konto took them. */
async function saveOnAccount(cookieHeader: string, csrf: string, prefs: Record<string, string>): Promise<boolean> {
  if (!csrf) return false;
  try {
    const res = await fetch(`${accountApiUrl()}/api/prefs`, {
      method: 'PUT',
      headers: { cookie: cookieHeader, 'x-csrf': csrf, 'content-type': 'application/json' },
      body: JSON.stringify({ prefs }),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
    return res.ok;
  } catch {
    return false;
  }
}

/** An app deletes its token on 401, so a konto that did not answer is 503 (#414). */
function notSignedIn(c: Context<AppEnv>): Response {
  if (!c.var.accountDown) return c.json({ error: 'unauthorized' }, 401);
  c.header('retry-after', '5');
  return c.json({ error: 'account_unavailable' }, 503);
}

/** One of those who approve manuscripts (#433): an account in `REVIEWER_EMAILS` whose address is confirmed. */
export const isReviewer = (user: SessionUser | null): user is SessionUser =>
  !!user?.verified && (process.env.REVIEWER_EMAILS ?? '').split(',').some((e) => e.trim().toLowerCase() === user.email.toLowerCase());

/** 401 for API-ruter som krever innlogget bruker (sync m.m.). */
export async function requireUser(c: Context<AppEnv>, next: Next): Promise<Response | void> {
  if (!c.var.user) return notSignedIn(c);
  await next();
}

/**
 * 402 for API-ruter som krever FLOGVIT.plus eller Bibel-passet — «husking»
 * (skylagring/sync) er en del av abonnementet (Vegards beslutning 2026-07-22). Samme
 * responsform som kontos sync-API. Alt lokalt (localStorage/IndexedDB) er
 * gratis; kildekoden er åpen så selvhosting uten gating kan komme senere.
 */
export async function requirePlus(c: Context<AppEnv>, next: Next): Promise<Response | void> {
  if (!c.var.user) return notSignedIn(c);
  if (!c.var.user.plus) return c.json({ error: 'plus_required' }, 402);
  await next();
}
