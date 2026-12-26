import { afterAll, beforeEach, describe, expect, setSystemTime, test } from 'bun:test';
import { Hono } from 'hono';
import { minneRegnskap } from '../src/lib/minne-regnskap.ts';
import {
  PAGE_CACHE_DEFAULTS,
  clearPageCache,
  configurePageCache,
  resetPageCache,
  setContentVersionReader,
  withPageCache,
} from '../src/lib/page-cache.ts';
import { paceLimiter } from '../src/lib/rate-limit.ts';

// Mikrocachen (GitHub #4): anonyme GET-HTML-sider caches og får Cache-Control;
// innloggede forespørsler og /api/* går alltid gjennom.

// Lastvernet er modulnivå-tilstand, og `bun test` kjører alle filene i samme
// prosess: `lastavvisning` nedenfor skrur taket ned til ETT render-spor, og uten
// denne linja hadde hver etterfølgende fil målt mot det (#72). Den står på
// toppnivå med vilje — da fyrer den etter siste describe, uansett hvilken
// describe noen legger til nederst i fila.
afterAll(resetPageCache);

function buildApp() {
  let renders = 0;
  const app = new Hono();
  app.use('*', withPageCache);
  app.get('/side', (c) => {
    renders++;
    return c.html(`<html><body>render ${renders}</body></html>`);
  });
  app.get('/api/data', (c) => c.json({ renders: ++renders }));
  app.get('/borte', (c) => c.html('<html>404</html>', 404));
  return { app, getRenders: () => renders };
}

describe('withPageCache', () => {
  beforeEach(() => clearPageCache());

  test('anonym side caches: andre kall rendrer ikke på nytt', async () => {
    const { app, getRenders } = buildApp();
    const first = await app.request('/side');
    expect(first.headers.get('cache-control')).toContain('public');
    expect(await first.text()).toContain('render 1');

    const second = await app.request('/side');
    expect(second.headers.get('x-cache')).toBe('hit');
    expect(await second.text()).toContain('render 1');
    expect(getRenders()).toBe(1);
  });

  test('fv-session-cookie omgår cachen', async () => {
    const { app, getRenders } = buildApp();
    await app.request('/side');
    const res = await app.request('/side', { headers: { cookie: 'fv-session=abc' } });
    expect(res.headers.get('x-cache')).toBeNull();
    expect(res.headers.get('cache-control')).toBeNull();
    expect(getRenders()).toBe(2);
  });

  test('/api/* caches aldri', async () => {
    const { app } = buildApp();
    const a = await (await app.request('/api/data')).json();
    const b = await (await app.request('/api/data')).json();
    expect(a.renders).not.toBe(b.renders);
  });

  test('ikke-200 caches ikke', async () => {
    const { app } = buildApp();
    await app.request('/borte');
    const res = await app.request('/borte');
    expect(res.headers.get('x-cache')).toBeNull();
    expect(res.status).toBe(404);
  });

  test('query-strenger caches separat', async () => {
    const { app, getRenders } = buildApp();
    await app.request('/side?a=1');
    await app.request('/side?a=2');
    expect(getRenders()).toBe(2);
    const hit = await app.request('/side?a=1');
    expect(hit.headers.get('x-cache')).toBe('hit');
  });

  test('Cache-Control følger TTL-en, ikke en fast verdi', async () => {
    configurePageCache({ ttlMs: 60 * 60 * 1000 });
    const { app } = buildApp();
    const res = await app.request('/side');
    expect(res.headers.get('cache-control')).toContain('max-age=3600');
    configurePageCache({});
  });
});

// Innholdsversjon (#19): TTL-en er en time, så en import må tømme cachen framfor
// at leseren venter den ut. Hele poenget med den lange TTL-en er at crawlernes
// gjentak blir gratis — uten invalidering ville prisen vært en time gammelt
// innhold etter hvert innholdsdeploy.
describe('invalidering på innholdsversjon', () => {
  beforeEach(() => {
    clearPageCache();
    configurePageCache({ versionCheckMs: 0 });
  });

  test('ny sync-versjon tømmer cachen ved neste forespørsel', async () => {
    let version = '7';
    setContentVersionReader(async () => version);
    const { app, getRenders } = buildApp();

    await app.request('/side');
    expect((await app.request('/side')).headers.get('x-cache')).toBe('hit');

    version = '8'; // import kjørt
    const after = await app.request('/side');
    expect(after.headers.get('x-cache')).toBeNull();
    expect(getRenders()).toBe(2);
    setContentVersionReader(null);
  });

  test('uendret versjon rører ikke cachen', async () => {
    setContentVersionReader(async () => '7');
    const { app, getRenders } = buildApp();
    await app.request('/side');
    await app.request('/side');
    expect(getRenders()).toBe(1);
    setContentVersionReader(null);
  });

  test('DB nede beholder cachen — den er det eneste som kan svare', async () => {
    setContentVersionReader(async () => {
      throw new Error('DB nede');
    });
    const { app, getRenders } = buildApp();
    await app.request('/side');
    expect((await app.request('/side')).headers.get('x-cache')).toBe('hit');
    expect(getRenders()).toBe(1);
    setContentVersionReader(null);
  });

  test('versjonen slås opp høyst én gang per intervall', async () => {
    let reads = 0;
    configurePageCache({ versionCheckMs: 60 * 1000 });
    setContentVersionReader(async () => {
      reads++;
      return '7';
    });
    const { app } = buildApp();
    await app.request('/side?a=1');
    await app.request('/side?a=2');
    await app.request('/side?a=3');
    expect(reads).toBe(1);
    setContentVersionReader(null);
  });
});

// Lastavvisning (GitHub #14): anonyme render over taket får 503 + Retry-After
// i stedet for å stå i kø til Caddy kutter med 502. Utløpt cache-innhold
// serveres ved overlast (stale-while-shedding). Innloggede berøres aldri.

/** App der hver render venter på en port vi åpner fra testen. */
function buildGatedApp() {
  let renders = 0;
  const gates: Array<() => void> = [];
  const app = new Hono();
  app.use('*', withPageCache);
  app.get('/side', async (c) => {
    renders++;
    await new Promise<void>((resolve) => gates.push(resolve));
    return c.html(`<html><body>render ${renders}</body></html>`);
  });
  return { app, gates, getRenders: () => renders };
}

describe('lastavvisning', () => {
  beforeEach(() => {
    clearPageCache();
    configurePageCache({ maxConcurrentRenders: 1, queueWaitMs: 30, ttlMs: 5 * 60 * 1000 });
  });

  test('over taket uten stale: 503 med Retry-After', async () => {
    const { app, gates } = buildGatedApp();
    const first = app.request('/side?a=1');
    while (gates.length === 0) await Bun.sleep(1);

    const shed = await app.request('/side?a=2');
    expect(shed.status).toBe(503);
    expect(shed.headers.get('retry-after')).toBe('30');

    gates.shift()!();
    expect((await first).status).toBe(200);
  });

  test('kø: venter på ledig plass og rendrer når den frigjøres', async () => {
    configurePageCache({ maxConcurrentRenders: 1, queueWaitMs: 2000, ttlMs: 5 * 60 * 1000 });
    const { app, gates, getRenders } = buildGatedApp();
    const first = app.request('/side?a=1');
    while (gates.length === 0) await Bun.sleep(1);

    const queued = app.request('/side?a=2');
    await Bun.sleep(5);
    expect(getRenders()).toBe(1); // står i kø, har ikke fått slippe til

    gates.shift()!();
    await first;
    while (gates.length === 0) await Bun.sleep(1);
    gates.shift()!();
    expect((await queued).status).toBe(200);
    expect(getRenders()).toBe(2);
  });

  test('utløpt cache serveres ved overlast (stale-while-shedding)', async () => {
    configurePageCache({ maxConcurrentRenders: 1, queueWaitMs: 30, ttlMs: 1 });
    const { app, gates } = buildGatedApp();
    const prime = app.request('/side?a=1');
    while (gates.length === 0) await Bun.sleep(1);
    gates.shift()!();
    expect((await prime).status).toBe(200);
    await Bun.sleep(5); // entry utløpt

    const blocker = app.request('/side?a=2');
    while (gates.length === 0) await Bun.sleep(1);

    const stale = await app.request('/side?a=1');
    expect(stale.status).toBe(200);
    expect(stale.headers.get('x-cache')).toBe('stale');
    expect(await stale.text()).toContain('render 1');

    gates.shift()!();
    await blocker;
  });

  test('innloggede går utenom semaforen', async () => {
    const { app, gates, getRenders } = buildGatedApp();
    const first = app.request('/side?a=1');
    while (gates.length === 0) await Bun.sleep(1);

    const loggedIn = app.request('/side?a=2', { headers: { cookie: 'fv-session=abc' } });
    while (gates.length < 2) await Bun.sleep(1);
    expect(getRenders()).toBe(2);

    gates.shift()!();
    gates.shift()!();
    expect((await loggedIn).status).toBe(200);
    await first;
  });
});

// Per-avsender-tak (#126): lastvernet talte samtidige render uten å se HVEM, så
// én adresse (13.140.37.198, fire roterende nettleserstrenger, ingen
// UA-signatur) fylte alle plassene alene og ga 503 til alle andre i sju
// sekunder. Forespørsel N+1 fra SAMME avsender skal avvises før noen andre.
// Avsenderen er adressen kanten (Caddy, `(klientip)`) skriver i
// X-Forwarded-For — HØYRE ledd, så et ledd klienten setter selv ikke gir en
// fersk bøtte.
describe('per-avsender-tak (#126)', () => {
  const fra = (ip: string) => ({ headers: { 'x-forwarded-for': ip } });

  beforeEach(() => {
    // Hele tilstanden, ikke bare cachen: en test som røk mens en render sto
    // åpen skal ikke holde plassene for de neste.
    resetPageCache();
    configurePageCache({
      maxConcurrentRenders: 2,
      maxQueuedRenders: 2,
      maxRendersPerSender: 1,
      queueWaitMs: 2000,
      ttlMs: 5 * 60 * 1000,
    });
  });

  test('én avsender over sitt tak avvises straks, mens en annen fortsatt slipper til', async () => {
    const { app, gates } = buildGatedApp();
    const a1 = app.request('/side?a=1', fra('13.140.37.198'));
    while (gates.length === 0) await Bun.sleep(1);

    const t0 = performance.now();
    const a2 = await app.request('/side?a=2', fra('13.140.37.198'));
    expect(a2.status).toBe(429);
    expect(a2.headers.get('retry-after')).toBe('30');
    expect(performance.now() - t0).toBeLessThan(500); // ikke etter fristen

    const b = app.request('/side?a=3', fra('84.208.1.1'));
    while (gates.length < 2) await Bun.sleep(1); // B fikk en plass

    gates.shift()!();
    gates.shift()!();
    expect((await a1).status).toBe(200);
    expect((await b).status).toBe(200);
  });

  test('avsenderen tar heller ikke køen — den som kommer etter får plassen', async () => {
    configurePageCache({
      maxConcurrentRenders: 1,
      maxQueuedRenders: 1,
      maxRendersPerSender: 1,
      queueWaitMs: 2000,
      ttlMs: 5 * 60 * 1000,
    });
    const { app, gates, getRenders } = buildGatedApp();
    const a1 = app.request('/side?a=1', fra('13.140.37.198'));
    while (gates.length === 0) await Bun.sleep(1);

    // Uten taket hadde A2 stått i den ene kø-plassen, og B fått 503 med en gang.
    const t0 = performance.now();
    const a2 = await app.request('/side?a=2', fra('13.140.37.198'));
    expect(a2.status).toBe(429);
    expect(performance.now() - t0).toBeLessThan(500);
    const b = app.request('/side?a=3', fra('84.208.1.1'));
    await Bun.sleep(5);
    expect(getRenders()).toBe(1); // B står i kø, ikke avvist

    gates.shift()!();
    expect((await a1).status).toBe(200);
    while (gates.length === 0) await Bun.sleep(1);
    gates.shift()!();
    expect((await b).status).toBe(200);
    expect(getRenders()).toBe(2);
  });

  test('avsenderen er HØYRE ledd i X-Forwarded-For — et ledd klienten setter selv hjelper ikke', async () => {
    const { app, gates } = buildGatedApp();
    const a1 = app.request('/side?a=1', fra('10.0.0.1, 13.140.37.198'));
    while (gates.length === 0) await Bun.sleep(1);

    const a2 = await app.request('/side?a=2', fra('10.0.0.2, 13.140.37.198'));
    expect(a2.status).toBe(429);

    gates.shift()!();
    await a1;
  });

  test('plassen gis tilbake: etter en ferdig render, og etter en kø-plass som gikk ut', async () => {
    configurePageCache({
      maxConcurrentRenders: 1,
      maxQueuedRenders: 1,
      maxRendersPerSender: 1,
      queueWaitMs: 30,
      ttlMs: 5 * 60 * 1000,
    });
    const { app, gates } = buildGatedApp();

    // Ferdig render → samme avsender slipper til igjen.
    const a1 = app.request('/side?a=1', fra('13.140.37.198'));
    while (gates.length === 0) await Bun.sleep(1);
    gates.shift()!();
    expect((await a1).status).toBe(200);
    const a2 = app.request('/side?a=2', fra('13.140.37.198'));
    while (gates.length === 0) await Bun.sleep(1);

    // B står i kø og gir opp etter fristen — da skal B ikke stå som opptatt.
    expect((await app.request('/side?a=3', fra('84.208.1.1'))).status).toBe(503);
    gates.shift()!();
    expect((await a2).status).toBe(200);
    const b2 = app.request('/side?a=4', fra('84.208.1.1'));
    while (gates.length === 0) await Bun.sleep(1);
    gates.shift()!();
    expect((await b2).status).toBe(200);
  });

  test('en avsender under taket merker ingenting', async () => {
    configurePageCache({
      maxConcurrentRenders: 2,
      maxQueuedRenders: 2,
      maxRendersPerSender: 2,
      queueWaitMs: 2000,
      ttlMs: 5 * 60 * 1000,
    });
    const { app, gates } = buildGatedApp();
    const a1 = app.request('/side?a=1', fra('13.140.37.198'));
    const a2 = app.request('/side?a=2', fra('13.140.37.198'));
    while (gates.length < 2) await Bun.sleep(1);
    gates.shift()!();
    gates.shift()!();
    expect((await a1).status).toBe(200);
    expect((await a2).status).toBe(200);
  });

  test('uten adresse gjelder bare det felles taket — ukjente deler ikke én bøtte', async () => {
    const { app, gates } = buildGatedApp();
    const x1 = app.request('/side?a=1');
    const x2 = app.request('/side?a=2');
    while (gates.length < 2) await Bun.sleep(1);
    gates.shift()!();
    gates.shift()!();
    expect((await x1).status).toBe(200);
    expect((await x2).status).toBe(200);
  });

  test('standarden: én avsender kan aldri ta alle plassene', () => {
    expect(PAGE_CACHE_DEFAULTS.maxRendersPerSender).toBeGreaterThanOrEqual(1);
    expect(PAGE_CACHE_DEFAULTS.maxRendersPerSender).toBeLessThan(
      PAGE_CACHE_DEFAULTS.maxConcurrentRenders,
    );
  });
});

// Readers before scrapers (#332). On 20–22 December the load protection refused
// up to 160 000 requests a day: thousands of addresses with a few requests each
// asked for chapters in chosen translations and took every place. The refusal
// did not see who was asking.
const until = async (done: () => boolean) => {
  while (!done()) await Bun.sleep(1);
};
/** Opens every gate until the given requests are answered. */
async function finish(gates: Array<() => void>, pending: Array<Response | Promise<Response>>) {
  let left = true;
  const all = Promise.all(pending).finally(() => (left = false));
  while (left) {
    while (gates.length) gates.shift()!();
    await Bun.sleep(1);
  }
  return all;
}
const from = (ip: string, headers: Record<string, string> = {}) => ({
  headers: { 'x-forwarded-for': ip, ...headers },
});
/** What makes a reader: the headers, and the files the address has fetched before. */
const READERS: [string, Record<string, string>, string[]][] = [
  ['a cookie of ours', { cookie: 'x=1; fv-prefs=%7B%7D' }, []],
  ['the style sheet fetched before', {}, ['/styles.css']],
  ['a script fetched before', {}, ['/js/search.js']],
  ['a page open that asks for the version', {}, ['/versjon.json']],
];

describe('a reader comes before a scraper (#332)', () => {
  beforeEach(resetPageCache);

  for (const [what, headers, files] of READERS) {
    test(`the places are full of strangers' requests: a reader with ${what} still gets 200`, async () => {
      const { app, gates, getRenders } = buildGatedApp();
      for (const file of files) await app.request(file, from('84.208.1.1'));
      // The settings we ship, and more senders than there are places and queue.
      const scrapers = Array.from({ length: 40 }, (_, i) => app.request(`/side?a=${i}`, from(`10.0.0.${i}`)));
      await until(() => gates.length > 0);
      await Bun.sleep(5);
      const before = getRenders();
      expect(before).toBeLessThan(PAGE_CACHE_DEFAULTS.maxConcurrentRenders);

      const reader = app.request('/side?reader', from('84.208.1.1', headers));
      await Bun.sleep(5);
      expect(getRenders()).toBe(before + 1); // a place at once, no queue
      const answers = await finish(gates, [reader, ...scrapers]);
      expect(answers[0]!.status).toBe(200);
      expect(answers.slice(1).some((r) => r.status === 503)).toBe(true); // it WAS too much
    });
  }

  test('a referer, a file that is not of a page or a cookie that is not ours makes no reader', async () => {
    configurePageCache({ maxConcurrentRenders: 3, maxQueuedRenders: 0, ttlMs: 60_000 });
    const { app, gates } = buildGatedApp();
    const running = [1, 2].map((i) => app.request(`/side?a=${i}`, from(`10.0.0.${i}`)));
    await until(() => gates.length === 2);
    const strangers: Record<string, string>[] = [
      { referer: 'https://www.google.com/' },
      // The scraper of 26 December sent one of ours with every search (#382).
      { referer: 'http://localhost/de/statistikk' },
      { cookie: 'session=1; notfv-prefs=1' },
      { 'user-agent': 'Mozilla/5.0 (Windows NT 10.0) Chrome/139.0.0.0' },
    ];
    for (const file of ['/robots.txt', '/sitemap.xml', '/foo.php']) await app.request(file, from('10.0.1.1'));
    for (const headers of strangers) {
      const res = await app.request('/side?s', from('10.0.1.1', headers));
      expect({ headers, status: res.status }).toEqual({ headers, status: 503 });
    }
    // Without an address there is nothing to know it by.
    await app.request('/styles.css');
    expect((await app.request('/side?s')).status).toBe(503);
    await finish(gates, running);
  });

  test('the files count for a day, and for a limited number of addresses', async () => {
    configurePageCache({ maxConcurrentRenders: 3, maxQueuedRenders: 0, ttlMs: 60_000 });
    const { app, gates } = buildGatedApp();
    const running = [1, 2].map((i) => app.request(`/side?a=${i}`, from(`10.0.0.${i}`)));
    await until(() => gates.length === 2);
    await app.request('/styles.css', from('84.208.1.1'));
    try {
      setSystemTime(Date.now() + 25 * 60 * 60 * 1000);
      expect((await app.request('/side?s', from('84.208.1.1'))).status).toBe(503);
    } finally {
      setSystemTime();
    }
    for (let i = 0; i < 20_100; i++) await app.request('/styles.css', from(`2001:db8::${i}`));
    expect(minneRegnskap().kilder['page-cache/filesFetchedAt']!.oppforinger).toBe(20_000);
    await finish(gates, running);
  });

  test('in the queue a reader goes first, and in a full queue takes the place of the oldest that is not', async () => {
    configurePageCache({ maxConcurrentRenders: 1, maxQueuedRenders: 2, queueWaitMs: 3000, ttlMs: 60_000 });
    const { app, gates } = buildGatedApp();
    const order: string[] = [];
    const ask = async (id: string, ip: string, headers = {}) => {
      const res = await app.request(`/side?a=${id}`, from(ip, headers));
      order.push(`${id}:${res.status}`);
      return res;
    };
    const running = ask('running', '10.0.0.1');
    await until(() => gates.length === 1);
    const oldest = ask('oldest', '10.0.0.2');
    await Bun.sleep(2);
    const newer = ask('newer', '10.0.0.3');
    await Bun.sleep(2);
    const reader = ask('reader', '10.0.0.4', { cookie: 'fv-prefs=1' });
    await until(() => order.length === 1);
    expect(order).toEqual(['oldest:503']);
    await finish(gates, [running, oldest, newer, reader]);
    expect(order).toEqual(['oldest:503', 'running:200', 'reader:200', 'newer:200']);
  });

  test('one address with both kinds of requests never holds every place', async () => {
    const { app, gates } = buildGatedApp();
    const mixed = Array.from({ length: 12 }, (_, i) =>
      app.request(`/side?a=${i}`, from('10.0.0.1', i % 2 ? { cookie: 'fv-prefs=1' } : {})),
    );
    await until(() => gates.length > 0);
    await Bun.sleep(5);
    expect(gates.length).toBeLessThan(PAGE_CACHE_DEFAULTS.maxConcurrentRenders);
    await finish(gates, mixed);
  });

  test('a scraper on the same address does not use up what a reader there may ask for', async () => {
    configurePageCache({ senderBurst: 2, senderPerSecond: 0.5 });
    const { app } = buildApp();
    for (const a of [1, 2]) expect((await app.request(`/side?a=${a}`, from('10.0.0.1'))).status).toBe(200);
    expect((await app.request('/side?a=3', from('10.0.0.1'))).status).toBe(429);
    expect((await app.request('/side?a=3', from('10.0.0.1', { cookie: 'fv-prefs=1' }))).status).toBe(200);
  });
});

describe('one sender that asks for thousands of pages is stopped by itself (#332)', () => {
  beforeEach(resetPageCache);

  test('over its allowance: 429 with the time to wait, while others get their pages', async () => {
    configurePageCache({ senderBurst: 3, senderPerSecond: 0.5 });
    const { app, getRenders } = buildApp();
    for (const a of [1, 2, 3]) expect((await app.request(`/side?a=${a}`, from('10.0.0.1'))).status).toBe(200);
    const over = await app.request('/side?a=4', from('10.0.0.1'));
    expect(over.status).toBe(429);
    const wait = Number(over.headers.get('retry-after'));
    expect(wait).toBeGreaterThanOrEqual(1);
    expect(wait).toBeLessThanOrEqual(2);
    expect(getRenders()).toBe(3);
    expect((await app.request('/side?a=4', from('10.0.0.2'))).status).toBe(200);
    // Pages in the cache cost nothing and are not counted.
    expect((await app.request('/side?a=1', from('10.0.0.1'))).headers.get('x-cache')).toBe('hit');
  });

  test('it is slowed, not shut out: the allowance comes back', async () => {
    configurePageCache({ senderBurst: 1, senderPerSecond: 20 });
    const { app } = buildApp();
    expect((await app.request('/side?a=1', from('10.0.0.1'))).status).toBe(200);
    expect((await app.request('/side?a=2', from('10.0.0.1'))).status).toBe(429);
    await Bun.sleep(80);
    expect((await app.request('/side?a=2', from('10.0.0.1'))).status).toBe(200);
  });

  test('the allowance we ship: room for a reader, not for thousands of pages', () => {
    expect(PAGE_CACHE_DEFAULTS.senderBurst).toBeGreaterThanOrEqual(300);
    expect(PAGE_CACHE_DEFAULTS.senderBurst).toBeLessThan(1000);
    // `Crawl-delay: 2` in robots.txt is half a page a second.
    expect(PAGE_CACHE_DEFAULTS.senderPerSecond).toBe(0.5);
  });

  test('the senders it remembers are bounded, and one whose allowance is full again is forgotten', async () => {
    const pace = paceLimiter<string>(2, 100, 10);
    for (let i = 0; i < 50; i++) pace(`ip${i}`);
    expect(pace.maaling().oppforinger).toBe(10);
    await Bun.sleep(30);
    pace('one more');
    expect(pace.maaling().oppforinger).toBe(1);
  });
});

describe('a page in the cache is never answered with 503 (#332)', () => {
  beforeEach(resetPageCache);

  test('under load: the cached page is served, fresh and expired, at once', async () => {
    configurePageCache({ ttlMs: 60 });
    const { app, gates } = buildGatedApp();
    await finish(gates, [app.request('/side')]);
    const scrapers = Array.from({ length: 40 }, (_, i) => app.request(`/side?a=${i}`, from(`10.0.0.${i}`)));
    await until(() => gates.length > 0);
    const fresh = await app.request('/side', from('10.0.1.1'));
    expect([fresh.status, fresh.headers.get('x-cache')]).toEqual([200, 'hit']);

    await Bun.sleep(70); // expired
    const t0 = performance.now();
    const stale = await app.request('/side', from('10.0.1.1'));
    expect([stale.status, stale.headers.get('x-cache')]).toEqual([200, 'stale']);
    expect(performance.now() - t0).toBeLessThan(500); // not after the 3 s in the queue
    await finish(gates, scrapers);
  });

  test('an expired page is served when its sender is over the allowance', async () => {
    configurePageCache({ ttlMs: 1, senderBurst: 1, senderPerSecond: 0.5 });
    const { app } = buildApp();
    await app.request('/side', from('10.0.0.1'));
    await Bun.sleep(5);
    const res = await app.request('/side', from('10.0.0.1'));
    expect([res.status, res.headers.get('x-cache')]).toEqual([200, 'stale']);
  });

  test('an expired page is served when the new render fails', async () => {
    configurePageCache({ ttlMs: 1 });
    let down = false;
    const app = new Hono();
    app.onError((_e, c) => c.text('down', 503, { 'retry-after': '30' }));
    app.use('*', withPageCache);
    app.get('/side', (c) => {
      if (down) throw new Error('the database is away');
      return c.html('<html>fine</html>');
    });
    await app.request('/side');
    down = true;
    await Bun.sleep(5);
    const res = await app.request('/side');
    expect([res.status, res.headers.get('x-cache'), res.headers.get('retry-after')]).toEqual([200, 'stale', null]);
    expect(await res.text()).toBe('<html>fine</html>');
    expect((await app.request('/side?new')).status).toBe(503); // nothing to fall back on
  });

  test('many asking for the same missing page share one render and one place', async () => {
    configurePageCache({ maxConcurrentRenders: 1, maxQueuedRenders: 0 });
    const { app, gates, getRenders } = buildGatedApp();
    const same = Array.from({ length: 20 }, (_, i) => app.request('/side', from(`10.0.0.${i}`)));
    await until(() => gates.length > 0);
    const answers = await finish(gates, same);
    expect(answers.map((r) => r.status)).toEqual(Array(20).fill(200));
    expect(getRenders()).toBe(1);
  });

  test('a render that could not be kept is not shared: each asks for itself', async () => {
    let renders = 0;
    const app = new Hono();
    app.use('*', withPageCache);
    app.get('/side', async (c) => {
      const n = ++renders;
      await Bun.sleep(5);
      return n === 1 ? c.html('gone', 404) : c.html('<html>here</html>');
    });
    const [first, second] = await Promise.all([app.request('/side'), app.request('/side')]);
    expect([first!.status, second!.status]).toEqual([404, 200]);
  });

  test('pages with a query are kept, and shared, also when the rest is full of pages without one', async () => {
    configurePageCache({ maxTotalBytes: 5000 });
    let renders = 0;
    const app = new Hono();
    app.use('*', withPageCache);
    app.get('*', async (c) => {
      renders++;
      await Bun.sleep(5);
      return c.html('x'.repeat(1000));
    });

    for (let i = 0; i < 20; i++) await app.request(`/en/sal/${i}`);
    renders = 0;
    const pair = '/en/sal/94?bible=kjv&secondary=osnb';
    await Promise.all(Array.from({ length: 4 }, () => app.request(pair)));
    expect((await app.request(pair)).headers.get('x-cache')).toBe('hit');
    expect(renders).toBe(1);
    // The next pages without a query do not take that place either.
    for (let i = 20; i < 40; i++) await app.request(`/en/sal/${i}`);
    expect((await app.request(pair)).headers.get('x-cache')).toBe('hit');
  });

  test('pages with a query never push out a page without one', async () => {
    const body = 'x'.repeat(1000);
    configurePageCache({ maxTotalBytes: 5000 });
    const app = new Hono();
    app.use('*', withPageCache);
    app.get('*', (c) => c.html(body));
    const cached = async (path: string) => (await app.request(path)).headers.get('x-cache') === 'hit';

    await app.request('/en/bidra');
    for (let i = 0; i < 50; i++) await app.request(`/en/sal/94?bible=${i}`);
    expect(await cached('/en/bidra')).toBe(true);

    // Among pages without a query the one nobody has asked for goes first.
    for (let i = 0; i < 20; i++) {
      await app.request(`/en/sal/${i}`);
      expect(await cached('/en/bidra')).toBe(true);
    }
    expect(await cached('/en/sal/1')).toBe(false);
  });

  test('a render that began before an import is neither kept nor shared', async () => {
    configurePageCache({ versionCheckMs: 0 });
    let version = '1';
    setContentVersionReader(async () => version);
    const { app, gates, getRenders } = buildGatedApp();
    const old = app.request('/side');
    await until(() => gates.length === 1);
    version = '2';
    const fresh = app.request('/side');
    await until(() => gates.length === 2); // its own render, not the old one
    gates.pop()!();
    const freshText = await (await fresh).text();
    gates.pop()!();
    await old;
    const kept = await app.request('/side');
    expect(kept.headers.get('x-cache')).toBe('hit');
    expect(await kept.text()).toBe(freshText);
    expect(getRenders()).toBe(2);
  });
});
