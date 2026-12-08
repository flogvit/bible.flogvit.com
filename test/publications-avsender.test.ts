// #103: nøkkelen rapporttaket på publiseringsrutene teller på. Ren logikk,
// uten database — DB-testen i publications.test.ts måler det samme gjennom
// hele ruta, men forsvinner med `beforeAll` når basen ikke svarer.
//
// Venstre ledd i X-Forwarded-For er klientens egen påstand; bare det kanten la
// på til HØYRE er vårt. Nøklet taket på venstre ledd, var hvert nytt påstått
// ledd en fersk bøtte — og taket intet tak.

import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { Hono } from 'hono';
import { clientKey } from '../src/routes/api/publications.ts';

// Ruta importerer db.ts transitivt, så fila bærer DB-taket (#74).
setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const nokkelFor = async (headers: Record<string, string>): Promise<string> => {
  const app = new Hono();
  app.get('/', (c) => c.text(clientKey(c as never)));
  return (await app.request('/', { headers })).text();
};

describe('rapporttakets nøkkel (#103)', () => {
  test('er høyre X-Forwarded-For-ledd, ikke klientens påstand til venstre', async () => {
    expect(await nokkelFor({ 'x-forwarded-for': '10.0.0.1, 203.0.113.77' })).toBe('203.0.113.77');
  });

  test('et nytt påstått venstre ledd gir samme nøkkel', async () => {
    const a = await nokkelFor({ 'x-forwarded-for': '10.0.0.1, 203.0.113.77' });
    const b = await nokkelFor({ 'x-forwarded-for': '10.0.0.2, 203.0.113.77' });
    expect(a).toBe(b);
  });

  test('x-real-ip uten X-Forwarded-For er også klientens egen — ingen egen bøtte', async () => {
    expect(await nokkelFor({ 'x-real-ip': '10.0.0.3' })).toBe(await nokkelFor({}));
  });
});
