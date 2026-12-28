// Selling the pass for the Bible alone (#414). konto has the prices and opens
// Stripe's checkout; no amount is written here.
import { accountApiUrl, PASS } from './session.ts';

/** The prices of what can be bought now, by currency, in the smallest unit and without VAT. */
export interface ForSale { plus: Record<string, number> | null; pass: Record<string, number> | null }

const FRESH_MS = 5 * 60_000;
const NOTHING: ForSale = { plus: null, pass: null };
let known: { at: number; sale: ForSale } | null = null;

/** Asked for anew every five minutes. When konto does not answer, the last answer stands. */
export async function forSale(): Promise<ForSale> {
  if (known && Date.now() - known.at < FRESH_MS) return known.sale;
  let sale = known?.sale ?? NOTHING;
  try {
    const res = await fetch(`${accountApiUrl()}/api/stripe/config`, { signal: AbortSignal.timeout(2000) });
    if (!res.ok) return sale;
    const { checkout } = (await res.json()) as { checkout?: { plus?: { prices?: Record<string, number> }; passes?: Record<string, { prices?: Record<string, number> }> } | null };
    sale = { plus: checkout?.plus?.prices ?? null, pass: checkout?.passes?.[PASS]?.prices ?? null };
    known = { at: Date.now(), sale };
  } catch {
    // The page says what it can without a price.
  }
  return sale;
}

/** For the tests: ask konto again. */
export const forgetForSale = (): void => { known = null; };

/** Stripe's checkout for the pass, as the signed-in reader; `have` when there is nothing to buy, null when it did not open. */
export async function openCheckout(cookie: string, csrf: string, lang: string, back: string): Promise<{ url: string } | 'have' | null> {
  try {
    const res = await fetch(`${accountApiUrl()}/api/stripe/checkout`, {
      method: 'POST',
      headers: { cookie, 'x-csrf': csrf, 'content-type': 'application/json' },
      body: JSON.stringify({ item: `pass:${PASS}`, lang, return: back }),
      signal: AbortSignal.timeout(8000),
    });
    const { url, error } = (await res.json()) as { url?: string; error?: string };
    if (res.ok && url?.startsWith('https://')) return { url };
    return error === 'already_plus' || error === 'pass_active' ? 'have' : null;
  } catch {
    return null;
  }
}
