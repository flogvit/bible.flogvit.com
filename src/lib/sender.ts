// Hvem som ba, slik KANTEN så det — én sannhet for alt som teller per avsender
// (lastvernet i page-cache.ts, ratelimitene i routes/api/publications.ts).

import type { Context } from 'hono';

/**
 * Avsenderen er adressen KANTEN skrev, altså HØYRE ledd i X-Forwarded-For.
 * Caddy (`(klientip)` i driftsrepoet) setter headeren til TCP-motparten og
 * ingenting annet i dag, men leste vi venstre ledd, ville én linje i
 * Caddyfila gjort det til et ledd klienten velger selv — og en fersk bøtte per
 * forespørsel er intet tak (bible.flogvit.com#103).
 *
 * Uten header vet vi ikke hvem det er: `null`, og kallstedet avgjør hva det
 * betyr for sitt tak.
 */
export function senderOf(c: Context): string | null {
  const xff = c.req.header('x-forwarded-for');
  if (!xff) return null;
  const last = xff.split(',').pop()?.trim();
  return last || null;
}
