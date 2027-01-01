// En minimal CDP-klient: nok til å måle LAYOUT i en ekte nettleser.
//
// Hvorfor ikke Playwright/Puppeteer: minimal-deps-regelen. Alt vi trenger er å
// starte Chrome, sette et viewport og kjøre et uttrykk — og Bun har allerede
// både prosess-spawning og WebSocket innebygd. Det er ~100 linjer mot et
// avhengighetstre på flere hundre pakker i deploy-porten vår.
//
// Chrome finnes ikke overalt. Den SKAL feile høyt om den mangler: en
// layout-vakt som stille hopper over seg selv er ingen vakt.
//
// Ett unntak fra «feil høyt», og det er en AVVEINING, ikke et flagg (#85):
// Chromes EGEN sandkasse får ikke starte under profilen en ubetjent
// agentkjøring ligger i. Nettleseren starter, DevTools-endepunktet svarer, men
// rendrerprosessen kommer aldri opp — og `Page.enable` går på tidsavbrudd etter
// 30 s. Porten kunne da ikke skille «layouten er brutt» fra «nettleseren fikk
// ikke starte»: begge var rødt, og et menneske måtte lese stacktracen.
//
// Vi starter derfor på nytt med `--no-sandbox`, og sier det høyt. Det er en
// annen avveining enn å slå sandkassen av for en LESER: denne nettleseren
// starter på `about:blank`, laster bare våre egne bytes fra en localhost-server
// vi selv nettopp startet, kjører bare uttrykk vi selv skriver, og lever i
// sekunder i en testprosess. Angrepsflaten sandkassen verner mot — fiendtlig
// innhold fra nettet — finnes ikke her.
//
// Alt ANNET som feiler er fortsatt en ekte feil. Ser du «CDP-tidsavbrudd» nå,
// er det ikke sandkassen: den navngir seg selv.

import { existsSync } from 'node:fs';
import { homedir } from 'node:os';

/**
 * Chrome's headless shell, as Playwright installs it: the newest one. To macOS every tab
 * of the whole Chrome is a window, also a headless one, and the Mac of whoever sits
 * there hangs while the tests open and close them. The shell makes none.
 */
function headlessShell(): string | undefined {
  if (process.platform !== 'darwin') return undefined;
  const dir = `${homedir()}/Library/Caches/ms-playwright`;
  const number = (path: string) => Number(/shell-(\d+)/.exec(path)![1]);
  return existsSync(dir)
    ? [...new Bun.Glob('chromium_headless_shell-*/*/chrome-headless-shell').scanSync({ cwd: dir, absolute: true })].sort((a, b) => number(b) - number(a))[0]
    : undefined;
}

const candidates = () => [
  process.env.CHROME_BIN,
  headlessShell(),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
].filter(Boolean) as string[];

export async function findChrome(): Promise<string> {
  for (const p of candidates()) {
    if (await Bun.file(p).exists()) return p;
  }
  throw new Error(
    `Fant ingen Chrome for layout-vakten. Prøvde:\n  ${candidates().join('\n  ')}\n` +
      'Sett CHROME_BIN til en Chrome/Chromium-binær.',
  );
}

export interface Viewport {
  width: number;
  height: number;
  /**
   * Emuler en telefon. Standard er `true` — layout-vakta måler mobil.
   * Delekortet er en fast 1200x630-flate uten `<meta viewport>`, og der ville
   * mobil-emuleringen lagt på et 980 px standardviewport i stedet.
   */
  mobile?: boolean;
}

/**
 * Kjenner Chrome igjen når dens EGEN sandkasse ikke lot seg starte.
 *
 * Begge linjene er ordrett Chromes egne, og de kommer FØR DevTools-adressen —
 * altså mens stderr uansett leses for å finne den. Regelen er formulert på
 * initialiseringen, ikke på ordet «sandbox» alene: en oppstart MED
 * `--no-sandbox` sier ingenting av dette, og kjente vi den igjen som en feil,
 * ville forsøk nummer to blitt meldt som mislykket selv om det virket.
 */
export function isSandboxInitFailure(stderr: string): boolean {
  return /sandbox initialization failed|failed to initialize sandbox/i.test(stderr);
}

const SANDBOX_WARNING =
  '⚠︎ Chromes egen sandkasse fikk ikke starte under denne profilen — rendreren kom aldri opp.\n' +
  '  Måler layouten på nytt med --no-sandbox. Nettleseren laster bare våre egne bytes fra\n' +
  '  localhost og lever i sekunder i denne testprosessen, så den avveiningen er tatt (#85).';

/** Utfallet av ETT forsøk på å starte nettleseren. */
export type LaunchAttempt<T> = { chrome: T } | { sandboxBroken: true };

/**
 * Prøv med sandkasse, og bare ved en SANDKASSEFEIL på nytt uten.
 *
 * Alt annet — en Chrome som ikke finnes, et tidsavbrudd med en annen årsak, en
 * WebSocket som ikke kobler — bæres videre uendret. Det er hele poenget med
 * saken: porten skal kunne skille de to tilstandene, ikke gjøre begge grønne.
 */
export async function launchWithSandboxFallback<T>(
  attempt: (noSandbox: boolean) => Promise<LaunchAttempt<T>>,
  warn: (msg: string) => void = (msg) => console.warn(msg),
): Promise<T> {
  const first = await attempt(false);
  if ('chrome' in first) return first.chrome;

  warn(SANDBOX_WARNING);
  const second = await attempt(true);
  if ('chrome' in second) return second.chrome;

  throw new Error(
    'Chrome fikk aldri opp en rendrerprosess, heller ikke med --no-sandbox. ' +
      'Da er dette ikke sandkassen, og layout-vakta har ingen nettleser å måle i.',
  );
}

/**
 * Hvor lenge helsesjekken venter på at rendreren kommer opp.
 *
 * Kort med vilje: den skal ikke være et nytt 30-sekunders tidsavbrudd. I den
 * kjente feilen svarer stderr uansett først, så fristen brukes bare hvis
 * rendreren blir borte uten å si hvorfor.
 */
const RENDERER_PROBE_MS = 10_000;

/**
 * How long ONE attempt in a tab may take: a navigation, navigating and settling
 * together (#307), or a call that leaves the page as it was (#371). It guards
 * against a tab that does not answer; it does not measure how fast a page is.
 *
 * On a busy Mac a tab locked up: its renderer waited in a synchronous call to
 * another Chrome process, every Chrome process stood at 0 CPU, and the same
 * tab then timed out on every page for up to six minutes. A new tab opened the
 * same address in 386 ms. So a locked tab is replaced once, not waited out. Two
 * attempts (40 s) end red with their own message before a test's 60 s cap.
 */
const ATTEMPT_MS = 20_000;

/** Closing a tab from the browser: a locked tab may never answer, and it does not have to. */
const CLOSE_TAB_MS = 5_000;

/** After the caller's own function timed out: does the tab still answer at all (#371)? */
const STILL_ANSWERS_MS = 5_000;

/** How long a Chrome may say nothing at all before it is stopped and started once more. Two starts (15 + 30 s) end before a hook's 60 s cap. */
const SILENT_MS = 15_000;

/** Chrome has not said one word since it was started. */
export class SilentChrome extends Error {}

/**
 * A Chrome that says nothing at all is started once more, and that is said aloud (#607).
 * One that says something is not: that is an answer, and the next one would say the same.
 */
export async function startAgainIfSilent<T>(
  start: (silentMs: number) => Promise<T>,
  warn: (msg: string) => void = (msg) => console.warn(msg),
): Promise<T> {
  try {
    return await start(SILENT_MS);
  } catch (err) {
    if (!(err instanceof SilentChrome)) throw err;
    warn(`⚠︎ ${err.message} Stopping it and starting once more (#607).`);
    return start(Infinity);
  }
}

/** A CDP call that got no answer in time, apart from every error that IS an answer. */
class CdpTimeout extends Error {}

/** The page answered, with another status than the test asked for: not a locked tab, so no new one (#82). */
class WrongStatus extends Error {}

/** What is left of one attempt's time, for each call in it. */
function attemptTime(): () => number {
  const deadline = Date.now() + ATTEMPT_MS;
  return () => Math.max(0, deadline - Date.now());
}

export class Chrome {
  private constructor(
    private proc: Bun.Subprocess,
    private ws: WebSocket,
    private userDataDir: string,
    /** Måler vi UTEN Chromes egen sandkasse? Se `SANDBOX_WARNING` og #85. */
    readonly sandboxDisabled: boolean,
  ) {}

  private nextId = 0;
  private pending = new Map<number, { settle: (msg: any) => void; fail: (err: Error) => void }>();

  /**
   * Hvorfor nettleseren er borte, eller null mens den lever (#275).
   *
   * Bun dreper prosessene en testfil har startet når en test i fila går ut på
   * tid — også Chrome fra `beforeAll`. Uten dette ventet hvert kall etterpå sine
   * 30 s og feilet som et navnløst «CDP-tidsavbrudd», så én rød test ble seks.
   */
  private gone: string | null = null;

  /** Løses når Chrome-prosessen har avsluttet, av hvilken grunn som helst. */
  get exited(): Promise<unknown> {
    return this.proc.exited;
  }

  /** Prosess-id-en, så en test kan drepe nettleseren slik Bun gjør. */
  get pid(): number {
    return this.proc.pid;
  }

  /** Kobler prosessens og forbindelsens slutt til `markGone()`. Én gang, ved oppstart. */
  private watchForDeath() {
    const why = () => (this.proc.signalCode ? `signal ${this.proc.signalCode}` : `exit-kode ${this.proc.exitCode}`);
    void this.proc.exited.then(() => this.markGone(why()));
    this.ws.addEventListener('close', () => {
      // Forbindelsen lukkes som regel FØR prosessen er høstet. Vent kort på
      // prosessen, så meldingen kan navngi signalet i stedet for bare «lukket».
      void Promise.race([this.proc.exited, Bun.sleep(1000)]).then(() =>
        this.markGone(this.proc.exitCode !== null || this.proc.signalCode ? why() : 'DevTools-forbindelsen ble lukket'),
      );
    });
  }

  private markGone(why: string) {
    if (this.gone) return;
    this.gone =
      `Chrome er borte (${why}). Bun dreper prosessene en testfil har startet når en test i ` +
      'fila går ut på tid («killed N dangling process»): se etter testen som feilet først (#275).';
    const err = new Error(this.gone);
    for (const { fail } of this.pending.values()) fail(err);
    this.pending.clear();
  }

  /**
   * Is the browser gone? Also before Bun has reaped the process (#307): a kill
   * closes the DevTools connection at once, and a locked tab must not be
   * replaced in a browser that is not there.
   */
  isGone(): boolean {
    if (!this.gone && (this.ws.readyState !== WebSocket.OPEN || this.proc.exitCode !== null || this.proc.signalCode)) {
      this.markGone(this.proc.signalCode ? `signal ${this.proc.signalCode}` : 'DevTools-forbindelsen ble lukket');
    }
    return this.gone !== null;
  }

  /** Throws #275's message when the browser is gone, so the first failure is the one named. */
  assertAlive() {
    if (this.isGone()) throw new Error(this.gone!);
  }

  static launch(): Promise<Chrome> {
    return launchWithSandboxFallback((noSandbox) => startAgainIfSilent((silentMs) => Chrome.attemptLaunch(noSandbox, silentMs)));
  }

  private static async attemptLaunch(noSandbox: boolean, silentMs: number): Promise<LaunchAttempt<Chrome>> {
    const bin = await findChrome();
    const userDataDir = `${process.env.TMPDIR ?? '/tmp'}/bibel-layout-${process.pid}-${Bun.nanoseconds()}`;
    const proc = Bun.spawn(
      [
        bin,
        '--headless=new',
        '--remote-debugging-port=0',
        `--user-data-dir=${userDataDir}`,
        '--no-first-run',
        '--no-default-browser-check',
        '--disable-gpu',
        // Overlay-scrollbarer: uten dette stjeler en klassisk scrollbar 15 px
        // av clientWidth, og målingen ville vært systematisk feil.
        '--hide-scrollbars',
        // Every tab we measure in gets the CPU, also one behind another tab.
        // Without these, Chrome runs its renderer at background priority on
        // macOS, and a busy Mac starves it for 30 s and more (#305, the same as
        // flogvit-image#263). Held by test/chrome-cdp-bakgrunnsfane.test.ts.
        '--disable-renderer-backgrounding',
        '--disable-backgrounding-occluded-windows',
        '--disable-background-timer-throttling',
        ...(noSandbox ? ['--no-sandbox'] : []),
        'about:blank',
      ],
      { stdout: 'ignore', stderr: 'pipe' },
    );

    // The browser ends with this process, also when it is killed and no `close()` runs: the
    // pipe closes then. 34 browsers from killed runs once stood for 20 hours, 10 GB.
    // It looks for the profile in the command first: the number may be another program's by then.
    const watcher = Bun.spawn(
      ['/bin/sh', '-c', 'cat; case "$(ps -o command= -p "$0")" in *"$1"*) kill -9 "$0"; sleep 1; rm -rf "$1";; esac', String(proc.pid), userDataDir],
      { stdin: 'pipe', stdout: 'ignore', stderr: 'ignore' },
    );
    watcher.unref();
    void proc.exited.then(() => watcher.kill('SIGKILL'));

    const stderr = new StderrWatcher(proc);
    const wsUrl = await stderr.devToolsUrl(silentMs).catch(async (err) => {
      proc.kill('SIGKILL');
      await proc.exited;
      await Bun.$`rm -rf ${userDataDir}`.quiet().nothrow();
      throw err;
    });
    const ws = new WebSocket(wsUrl);
    await new Promise<void>((res, rej) => {
      ws.onopen = () => res();
      ws.onerror = () => rej(new Error(`Fikk ikke koblet til Chrome på ${wsUrl}`));
    });

    const chrome = new Chrome(proc, ws, userDataDir, noSandbox);
    ws.onmessage = (e) => chrome.onMessage(String(e.data));
    chrome.watchForDeath();

    // DevTools-endepunktet svarer selv om rendreren er død — `Target.createTarget`
    // og `Target.attachToTarget` gir svar, og det er `Page.enable` som blir
    // stående. Derfor spør vi ETTER en rendrer før vi lover en nettleser.
    let probeError: unknown;
    const probe = chrome.probeRenderer().then(
      () => 'oppe' as const,
      (err) => {
        probeError = err;
        return 'nede' as const;
      },
    );
    const utfall = await Promise.race([probe, stderr.sandboxFailed.then(() => 'sandkasse' as const)]);

    if (utfall === 'oppe') return { chrome };
    await chrome.close();
    if (utfall === 'sandkasse' || stderr.sawSandboxFailure) return { sandboxBroken: true };
    throw probeError;
  }

  /** Kommer rendreren opp i det hele tatt? Samme tre kallene som `open()`. */
  private async probeRenderer(): Promise<void> {
    const { targetId } = await this.newTab(RENDERER_PROBE_MS);
    await this.closeTab(targetId);
  }

  /** @internal A new tab on `about:blank`, attached, with `Page.enable`. */
  async newTab(timeoutMs?: number): Promise<{ targetId: string; sessionId: string }> {
    const { targetId } = await this.send('Target.createTarget', { url: 'about:blank' }, undefined, timeoutMs);
    const { sessionId } = await this.send('Target.attachToTarget', { targetId, flatten: true }, undefined, timeoutMs);
    await this.send('Page.enable', {}, sessionId, timeoutMs);
    return { targetId, sessionId };
  }

  /** @internal Closes a tab from the BROWSER, not through its own session, which a locked tab never answers. */
  async closeTab(targetId: string) {
    await this.send('Target.closeTarget', { targetId }, undefined, CLOSE_TAB_MS).catch(() => {});
  }

  private onMessage(raw: string) {
    const msg = JSON.parse(raw);
    if (msg.id !== undefined) {
      this.pending.get(msg.id)?.settle(msg);
      this.pending.delete(msg.id);
    }
  }

  private send(method: string, params: unknown = {}, sessionId?: string, timeoutMs = 30_000): Promise<any> {
    if (this.gone) return Promise.reject(new Error(this.gone));
    const id = ++this.nextId;
    return new Promise((res, rej) => {
      const timer = setTimeout(() => {
        this.pending.delete(id);
        rej(new CdpTimeout(`CDP-tidsavbrudd: ${method}`));
      }, timeoutMs);
      this.pending.set(id, {
        settle: (msg) => {
          clearTimeout(timer);
          if (!msg.error) return res(msg.result);
          const err = new Error(`CDP ${method}: ${msg.error.message}`);
          if (!/Session with given id not found/.test(msg.error.message)) return rej(err);
          // The headless shell closes its tabs first when it is ended: is it the tab that is gone, or the browser?
          void Promise.race([this.proc.exited, Bun.sleep(1000)]).then(() => rej(this.isGone() ? new Error(this.gone!) : err));
        },
        fail: (err) => {
          clearTimeout(timer);
          rej(err);
        },
      });
      this.ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }

  /** Åpner en side og gir en håndtak til den. Lukk den med `page.close()`. */
  async open(url: string): Promise<Page> {
    const page = new Page(this, await this.newTab());
    await page.navigate(url);
    return page;
  }

  /** @internal */
  async call(method: string, params: unknown, sessionId: string, timeoutMs?: number) {
    return this.send(method, params, sessionId, timeoutMs);
  }

  async close() {
    try {
      this.ws.close();
    } catch {}
    this.proc.kill();
    // Chrome bruker av og til flere sekunder på å avslutte. Opprydding er ikke
    // verdt en flaky test: venter vi i det uendelige, er det teardown-en som
    // ryker, ikke noe som betyr noe.
    await Promise.race([this.proc.exited, Bun.sleep(3000)]);
    if (this.proc.exitCode === null && !this.proc.signalCode) this.proc.kill('SIGKILL');
    await Bun.$`rm -rf ${this.userDataDir}`.quiet().nothrow();
  }
}

export class Page {
  private sessionId: string;
  private targetId: string;
  /** What this tab was set up with, put back on a replacement tab (#307). */
  private viewport: Viewport | null = null;
  private focus = false;
  private touch = false;

  /** Where `navigate()` last went, and the viewport the page was loaded in. */
  private url = 'about:blank';
  private status: number | undefined;
  private loadedIn: Viewport | null = null;
  /**
   * What the test has done to the page since `navigate()` loaded it, or null
   * (#371). Such a page is never replaced: a fresh one is not the page the test
   * is about. Set when the call is SENT, since a click that got no answer may
   * have landed.
   */
  private changedBy: string | null = null;
  /** Has this navigation used its one new tab? */
  private replaced = false;
  /** Why this tab is given up: each call says so at once, until `navigate()` starts in a new one. */
  private lockedUp: Error | null = null;

  constructor(
    private chrome: Chrome,
    tab: { sessionId: string; targetId: string },
  ) {
    this.sessionId = tab.sessionId;
    this.targetId = tab.targetId;
  }

  /**
   * Navigerer og venter til dokumentet STÅR STILLE — ikke bare til det er
   * lastet.
   *
   * To feller ligger her. `Page.loadEventFired` sier ikke HVILKEN navigasjon
   * det gjaldt, så et load fra forrige side kan kvittere ut denne. Og appen
   * kunne laste seg selv på nytt: `pwa.js` kalte `location.reload()` når
   * service workeren tok over, altså rett etter første load (nå bare etter at
   * leseren har trykket, flogvit-com#339 — vernet står likevel). Måler man i
   * det vinduet, svarer Chrome «Inspected target navigated or closed» — eller,
   * verre, man måler et dokument som er på vei ut.
   *
   * Derfor: vent til `complete`, sett et merke i vinduet, og sjekk at merket
   * fortsatt er der en beat senere. Overlevde det, er dette dokumentet det vi
   * faktisk måler.
   *
   * And a tab that does not answer within `ATTEMPT_MS` is replaced once, in this
   * same `Page` (#307). A second locked tab is red with its own message; a
   * browser that is gone is red with #275's.
   *
   * `status` is what the page should answer. A refused page is a few words on a
   * narrow page, and a layout test measured it and was green (#82). It is read
   * from the document itself, so it holds for the page in a new tab too.
   */
  async navigate(url: string, status?: number) {
    // A jump keeps the document, and with it what the test has done there.
    const jump = url.includes('#') && url.split('#')[0] === this.url.split('#')[0];
    const keepsChanges = jump && this.changedBy !== null;
    this.url = url;
    this.status = status;
    this.loadedIn = this.viewport;
    this.replaced = false;
    try {
      if (this.lockedUp) await this.replaceTab();
      return await this.attempt(attemptTime());
    } catch (first) {
      if (first instanceof WrongStatus) throw first;
      this.chrome.assertAlive();
      if (keepsChanges) throw this.lockedAfterChange('navigate()');
      await this.reopen(first as Error, attemptTime());
    }
  }

  /** One attempt: navigate and settle, every call within what is left of the attempt's time. */
  private async attempt(left: () => number) {
    const { url } = this;
    const probe = <T>(fn: () => T) => this.evaluateWithin(left(), fn);
    const { errorText, loaderId } = (await this.chrome.call('Page.navigate', { url }, this.sessionId, left())) as {
      errorText?: string;
      loaderId?: string;
    };
    // Chrome shows a page of its own when a load fails, and that page settles too: the
    // test then went on in it and failed on `localStorage`, 16 tests in a row (#331).
    if (errorText) throw new Error(errorText);
    // Chrome names no loader for a jump within the document.
    this.changedBy = loaderId ? null : (this.changedBy ?? 'a jump within the page');
    while (left() > 0) {
      try {
        if ((await probe(() => document.readyState)) !== 'complete') {
          await Bun.sleep(25);
          continue;
        }
        await probe(() => {
          (window as unknown as Record<string, unknown>).__layoutProbe = 1;
        });
        await Bun.sleep(150);
        if (await probe(() => (window as unknown as Record<string, unknown>).__layoutProbe === 1)) {
          if (this.status === undefined) return;
          const got = await probe(
            () => (performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming).responseStatus,
          );
          if (got === this.status) return;
          throw new WrongStatus(`${url} answered ${got}, expected ${this.status}`);
        }
      } catch (err) {
        // Chrome er borte (#275): ingen vits i å vente ut fristen.
        if (err instanceof WrongStatus || this.chrome.isGone()) throw err;
        // ellers byttes dokumentet akkurat nå — prøv igjen
      }
      await Bun.sleep(25);
    }
    throw new Error(`Siden ble aldri stabil: ${url}`);
  }

  /** The same address in a new tab: this navigation's one replacement. */
  private async reopen(why: Error, left: () => number) {
    console.warn(
      `⚠︎ Fanen svarte ikke på ${this.url} (${why.message}). ` +
        'Lukker den og prøver én gang til i en ny fane (#307).',
    );
    this.replaced = true;
    try {
      await this.replaceTab();
      await this.attempt(left);
      // Loaded in the viewport it was first loaded in, then given the one it has now.
      if (this.viewport && this.viewport !== this.loadedIn) await this.applyViewport(this.viewport, left);
    } catch (second) {
      if (second instanceof WrongStatus) throw second;
      this.chrome.assertAlive();
      throw this.lockedAgain(second as Error);
    }
  }

  /** Closes this tab and puts a new one in its place, set up as this one was when it loaded the page. */
  private async replaceTab() {
    await this.chrome.closeTab(this.targetId);
    ({ sessionId: this.sessionId, targetId: this.targetId } = await this.chrome.newTab(RENDERER_PROBE_MS));
    this.changedBy = null;
    this.lockedUp = null;
    const left = attemptTime();
    if (this.loadedIn) await this.applyViewport(this.loadedIn, left);
    if (this.focus) await this.applyFocus(left);
    if (this.touch) await this.applyTouch(left);
  }

  /**
   * A call that leaves the page as it was (#371). A tab that locks up in it is
   * replaced, brought back to the same address and asked again, once per
   * navigation, unless the test has changed the page.
   */
  private async repeatable<T>(name: string, call: (left: () => number) => Promise<T>): Promise<T> {
    this.assertUsable();
    try {
      return await call(attemptTime());
    } catch (first) {
      if (!(first instanceof CdpTimeout)) throw first;
      this.chrome.assertAlive();
      if (this.changedBy) throw this.lockedAfterChange(name);
      if (this.replaced) throw this.lockedAgain(first);
      // One time for all of the second round, so it is red before a test's 60 s cap.
      const left = attemptTime();
      await this.reopen(first, left);
      try {
        return await call(left);
      } catch (second) {
        if (!(second instanceof CdpTimeout)) throw second;
        this.chrome.assertAlive();
        throw this.lockedAgain(second);
      }
    }
  }

  /** A call that changes the page, or may have: never sent again in another tab (#371). */
  private async changing<T>(name: string, call: () => Promise<T>): Promise<T> {
    this.assertUsable();
    this.changedBy ??= name;
    try {
      return await call();
    } catch (err) {
      if (!(err instanceof CdpTimeout)) throw err;
      this.chrome.assertAlive();
      throw this.lockedAfterChange(name);
    }
  }

  /** A browser that is gone says so first (#275), then a tab that is given up. */
  private assertUsable() {
    this.chrome.assertAlive();
    if (this.lockedUp) throw this.lockedUp;
  }

  private lockedAfterChange(name: string): Error {
    return (this.lockedUp = new Error(
      `The tab locked up in ${name} on ${this.url} (#371). It is not replaced: ` +
        `the test has changed the page (${this.changedBy}), and that would be gone in a new tab.`,
    ));
  }

  private lockedAgain(second: Error): Error {
    return (this.lockedUp = new Error(
      `Fanen svarte ikke på ${this.url}, heller ikke i en ny fane (#307): ${second.message}`,
    ));
  }

  async setViewport(viewport: Viewport) {
    this.viewport = viewport;
    // Many tests set the viewport BEFORE they navigate: `navigate()` gives it to the new tab.
    if (this.lockedUp) return this.chrome.assertAlive();
    await this.repeatable('setViewport()', (left) => this.applyViewport(viewport, left));
  }

  private async applyViewport({ width, height, mobile = true }: Viewport, left: () => number) {
    await this.chrome.call(
      'Emulation.setDeviceMetricsOverride',
      { width, height, deviceScaleFactor: 1, mobile },
      this.sessionId,
      left(),
    );
    // Overstyringen slår inn i renderer-prosessen, ikke synkront med
    // CDP-svaret. Måler man med én gang, kan `clientWidth` være det nye tallet
    // mens layouten fortsatt er den gamle — og da måler man et viewport som
    // aldri fantes. To animasjonsrammer er nok til at reflowen er ferdig.
    await this.evaluateWithin(
      left(),
      () =>
        new Promise<void>((res) => {
          requestAnimationFrame(() => requestAnimationFrame(() => res()));
        }),
    );
  }

  /**
   * Lar fanen oppføre seg som om den har fokus, også når den ikke er den
   * fremste. To faner i samme nettleser deler ett vindusfokus: uten dette får
   * bakgrunnsfanen aldri `:focus-visible`, og en fokussjekk der måler ingenting
   * (#163).
   */
  async emulateFocus() {
    this.focus = true;
    if (this.lockedUp) return this.chrome.assertAlive();
    await this.repeatable('emulateFocus()', (left) => this.applyFocus(left));
  }

  private async applyFocus(left: () => number) {
    await this.chrome.call('Emulation.setFocusEmulationEnabled', { enabled: true }, this.sessionId, left());
  }

  /** What the reader has asked the device for, `{}` for nothing (#396). Not put back on a replacement tab: set it again after a new `open()`. */
  async emulateMedia(features: Record<string, string>) {
    await this.repeatable('emulateMedia()', (left) =>
      this.chrome.call(
        'Emulation.setEmulatedMedia',
        { features: Object.entries(features).map(([name, value]) => ({ name, value })) },
        this.sessionId,
        left(),
      ),
    );
  }

  private async applyTouch(left?: () => number) {
    this.touch = true;
    await this.chrome.call('Emulation.setTouchEmulationEnabled', { enabled: true }, this.sessionId, left?.());
  }

  /** Et ekte musehjul over punktet (x, y), slik en leser skroller (#293). */
  async wheel(x: number, y: number, deltaY: number) {
    await this.changing('wheel()', () =>
      this.chrome.call('Input.dispatchMouseEvent', { type: 'mouseWheel', x, y, deltaX: 0, deltaY }, this.sessionId),
    );
  }

  /** Et ekte sveip med fingeren fra (x, y) og `dy` piksler oppover på skjermen (#293). */
  async swipeUp(x: number, y: number, dy: number) {
    const send = (type: string, py: number) =>
      this.chrome.call(
        'Input.dispatchTouchEvent',
        { type, touchPoints: type === 'touchEnd' ? [] : [{ x, y: py }] },
        this.sessionId,
      );
    await this.changing('swipeUp()', async () => {
      await this.applyTouch();
      await send('touchStart', y);
      for (let i = 1; i <= 10; i++) {
        await send('touchMove', y - (dy * i) / 10);
        await Bun.sleep(16);
      }
      await send('touchEnd', y - dy);
    });
  }

  /**
   * Et ekte musetrykk på viewport-punktet (x, y): pointerdown, mouseup og
   * click slik nettleseren selv sender dem. `el.click()` sender bare `click`,
   * og da går alt som skjer MELLOM trykk og slipp under radaren (#286: chrome.js
   * lukket studieblokkene på pointerdown, og klikket landet et annet sted).
   */
  async mouseClick(x: number, y: number) {
    const base = { x, y, button: 'left', clickCount: 1 };
    await this.changing('mouseClick()', async () => {
      await this.chrome.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, this.sessionId);
      await this.chrome.call('Input.dispatchMouseEvent', { type: 'mousePressed', ...base }, this.sessionId);
      await this.chrome.call('Input.dispatchMouseEvent', { type: 'mouseReleased', ...base }, this.sessionId);
    });
  }

  /** The pointer over the point (x, y), with nothing pressed: what `:hover` answers to. */
  async mouseMove(x: number, y: number) {
    await this.changing('mouseMove()', () => this.chrome.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y }, this.sessionId));
  }

  /** Et fingertrykk på viewport-punktet (x, y), med touch-emulering slått på. */
  async tap(x: number, y: number) {
    await this.changing('tap()', async () => {
      await this.applyTouch();
      await this.chrome.call('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }, this.sessionId);
      await this.chrome.call('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }, this.sessionId);
    });
  }

  /** Et tastetrykk (keydown + keyup) på det som har fokus, f.eks. `key('Escape')`. */
  async key(key: string) {
    // The browser's own handling (Esc closes a <dialog>) goes by the key code, not the name.
    const windowsVirtualKeyCode = { Escape: 27, Enter: 13, Tab: 9 }[key];
    const event = { key, code: key, windowsVirtualKeyCode };
    await this.changing('key()', async () => {
      await this.chrome.call('Input.dispatchKeyEvent', { type: 'keyDown', ...event }, this.sessionId);
      await this.chrome.call('Input.dispatchKeyEvent', { type: 'keyUp', ...event }, this.sessionId);
    });
  }

  /**
   * Kjører `fn` i siden og gir tilbake returverdien (må være JSON-bar).
   *
   * `fn` may change the page, so a tab that locks up from here on is red (#371).
   * An `fn` that only reads belongs in `measure()`.
   */
  async evaluate<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<T> {
    return this.changing('evaluate()', () => this.runInPage(undefined, fn, ...args));
  }

  /**
   * `evaluate()` for an `fn` that leaves the page as it found it: it only reads,
   * or puts back what it changed. If the tab locks up, `fn` is run again in a new
   * one (#371). An `fn` that clicks, types, stores or leaves a style behind must
   * use `evaluate()`: in a new tab its work would be gone, or done twice.
   */
  async measure<T, A extends unknown[]>(fn: (...args: A) => T, ...args: A): Promise<T> {
    try {
      return await this.repeatable('measure()', (left) => this.runInPage(left(), fn, ...args));
    } catch (err) {
      // It may have stopped before it put things back.
      this.changedBy ??= 'a measurement that threw';
      throw err;
    }
  }

  /** The caller's `fn`. It can wait for something that never comes, and then it is not the tab that is locked. */
  private async runInPage<T, A extends unknown[]>(
    timeoutMs: number | undefined,
    fn: (...args: A) => T,
    ...args: A
  ): Promise<T> {
    try {
      return await this.evaluateWithin(timeoutMs, fn, ...args);
    } catch (err) {
      if (!(err instanceof CdpTimeout)) throw err;
      const answers = await this.evaluateWithin(STILL_ANSWERS_MS, () => true).catch(() => false);
      throw answers ? new Error(`${err.message}: the function never finished, but the tab answers`) : err;
    }
  }

  private async evaluateWithin<T, A extends unknown[]>(
    timeoutMs: number | undefined,
    fn: (...args: A) => T,
    ...args: A
  ): Promise<T> {
    const expression = `(${fn.toString()})(${args.map((a) => JSON.stringify(a)).join(',')})`;
    const res = await this.chrome.call(
      'Runtime.evaluate',
      { expression, returnByValue: true, awaitPromise: true },
      this.sessionId,
      timeoutMs,
    );
    if (res.exceptionDetails) {
      throw new Error(`Feil i sidekonteksten: ${res.exceptionDetails.exception?.description ?? ''}`);
    }
    return res.result.value as T;
  }

  /**
   * PNG-bytene av viewportet. Brukes av `scripts/generate-og-card.ts` til å
   * rastrere delekortet (#65) — en skraper viser et bilde eller ingenting, så
   * wordmarken må finnes som piksler ett sted.
   *
   * `captureBeyondViewport: false` er poenget: kortet skal være NØYAKTIG
   * viewportet, ikke dokumentets fulle høyde. Deklarerer vi 1200x630 og
   * leverer noe annet, beskriver taggene et bilde som ikke finnes.
   */
  async screenshot(picture: ({ format: 'png' } | { format: 'jpeg'; quality: number }) & { clip?: { x: number; y: number; width: number; height: number; scale: number } } = { format: 'png' }): Promise<Uint8Array> {
    const { data } = await this.repeatable('screenshot()', (left) =>
      this.chrome.call('Page.captureScreenshot', { ...picture, captureBeyondViewport: false }, this.sessionId, left()),
    );
    return Uint8Array.from(atob(data), (ch) => ch.charCodeAt(0));
  }

  async close() {
    await this.chrome.closeTab(this.targetId);
  }
}

/**
 * Leser Chromes stderr HELE veien, ikke bare til DevTools-adressen dukker opp.
 *
 * Den gamle utgaven slapp taket idet adressen var funnet, og da var linja som
 * forklarer hvorfor rendreren aldri kom opp (#85) noe ingen leste — selv om den
 * sto der, ett hakk lenger opp i den samme strømmen.
 */
class StderrWatcher {
  /** Halen av det Chrome har sagt. Nok til å lete i, uten å vokse i det uendelige. */
  private tail = '';
  private waiters: Array<() => void> = [];
  sawSandboxFailure = false;
  private signalSandbox!: () => void;
  /** Løser seg NÅR sandkassen melder at den ikke lot seg starte — aldri ellers. */
  readonly sandboxFailed = new Promise<void>((res) => {
    this.signalSandbox = res;
  });

  constructor(proc: Bun.Subprocess) {
    void this.pump(proc);
  }

  private async pump(proc: Bun.Subprocess) {
    const reader = (proc.stderr as ReadableStream<Uint8Array>).getReader();
    const dec = new TextDecoder();
    try {
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        this.tail = (this.tail + dec.decode(value, { stream: true })).slice(-65_536);
        if (!this.sawSandboxFailure && isSandboxInitFailure(this.tail)) {
          this.sawSandboxFailure = true;
          this.signalSandbox();
        }
        for (const w of this.waiters.splice(0)) w();
      }
    } catch {
      // Prosessen er borte; fristene under gir feilmeldingen.
    }
    for (const w of this.waiters.splice(0)) w();
  }

  async devToolsUrl(silentMs: number): Promise<string> {
    const started = Date.now();
    const deadline = started + 30_000;
    for (;;) {
      const m = this.tail.match(/ws:\/\/\S+/);
      if (m) return m[0];
      if (Date.now() >= deadline) break;
      if (!this.tail && Date.now() - started >= silentMs) throw new SilentChrome(`Chrome said nothing for ${silentMs / 1000} s after it was started.`);
      await Promise.race([new Promise<void>((res) => this.waiters.push(res)), Bun.sleep(100)]);
    }
    throw new Error(`Chrome annonserte aldri en DevTools-adresse. stderr:\n${this.tail}`);
  }
}
