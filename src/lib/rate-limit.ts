// Rate-limit i minnet: høyst `max` kall per nøkkel innenfor et fast vindu.
// Brukt av sync, contrib og publiseringsrutene, som hver hadde sin egen kopi
// fram til #122. Alle stopper løpske klienter, ikke vanlig bruk.
//
// Kartet ligger INNE i fabrikken, så sveipen i `test/minne-regnskap.test.ts`
// (som leser `const … = new Map` på modulnivå) ser det ikke. Hvert kallsted
// melder derfor sin begrenser inn selv, med et literalt navn:
//
//   const limit = rateLimiter<number>(30);
//   registrerMinnekilde('sync/rateLimitMap', limit.maaling);
//
// En utløpt oppføring OVERSKRIVES framfor å slettes, så kartet er like stort
// som antall ulike nøkler siden oppstart — derfor må det måles (#110).

import type { Minnemaaling } from './minne-regnskap.ts';

export interface RateLimiter<K> {
  (key: K): boolean;
  maaling: () => Minnemaaling;
}

export function rateLimiter<K>(max: number, windowMs = 60_000): RateLimiter<K> {
  const seen = new Map<K, { count: number; resetAt: number }>();
  const tillat = (key: K): boolean => {
    const now = Date.now();
    const entry = seen.get(key);
    if (!entry || now > entry.resetAt) {
      seen.set(key, { count: 1, resetAt: now + windowMs });
      return true;
    }
    if (entry.count >= max) return false;
    entry.count++;
    return true;
  };
  return Object.assign(tillat, { maaling: () => ({ oppforinger: seen.size }) });
}

export interface PaceLimiter<K> {
  /** 0 when the key may go on (and is counted), else the seconds until it may. */
  (key: K): number;
  maaling: () => Minnemaaling;
}

/**
 * At most `burst` at once and `perSecond` over time, per key (#332).
 *
 * Not a fixed window like `rateLimiter`: a sender that goes on asking is slowed
 * to the pace, instead of getting a whole window's worth in one go and then
 * nothing, and it can be told how long to wait. The page views see far more
 * senders than the API routes do, so this one also forgets: a key is one number
 * (when its allowance is full again), gone once that time has passed, and there
 * are never more than `maxRemembered`. A forgotten key has a full allowance, no more.
 */
export function paceLimiter<K>(burst: number, perSecond: number, maxRemembered = 50_000): PaceLimiter<K> {
  const fullAgainAt = new Map<K, number>();
  const step = 1000 / perSecond;
  const pace = (key: K): number => {
    const now = Date.now();
    const next = Math.max(now, fullAgainAt.get(key) ?? 0) + step;
    const over = next - now - burst * step;
    if (over > 0) return Math.ceil(over / 1000);
    fullAgainAt.delete(key); // last in line again: the front is who asked longest ago
    fullAgainAt.set(key, next);
    for (const [k, at] of fullAgainAt) {
      if (at > now && fullAgainAt.size <= maxRemembered) break;
      fullAgainAt.delete(k);
    }
    return 0;
  };
  return Object.assign(pace, { maaling: () => ({ oppforinger: fullAgainAt.size }) });
}
