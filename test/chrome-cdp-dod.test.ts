// En nettleser som er BORTE skal si det, ikke vente (#275).
//
// Bun dreper prosessene en testfil har startet når en test i fila går ut på
// tid — også Chrome fra `beforeAll` («killed 1 dangling process», SIGTERM). Før
// #275 merket ikke `chrome-cdp.ts` det: hvert påfølgende CDP-kall ventet sine
// 30 s og feilet som et navnløst «CDP-tidsavbrudd», så én rød test i
// `tilgjengelighet.test.ts` ble seks, og ingen av de fem siste sa hvorfor.
//
// Taket er 25 s: under CDP-timerens 30, så et kall som venter på den i stedet for
// å avvises, går ut på tid. Buns standard på 5 s holdt ikke til å STARTE Chrome
// på en travel maskin (#327). Meldingen testene krever («Chrome er borte») kan
// uansett ikke komme fra timeren, som sier «CDP-tidsavbrudd».

import { expect, setDefaultTimeout, test } from 'bun:test';
import { Chrome } from './chrome-cdp.ts';

setDefaultTimeout(25_000);

/** Chrome tar SIGTERM pent og avslutter med 0; Bun kan også drepe hardere. */
const BORTE = /Chrome er borte \((signal SIG[A-Z]+|exit-kode \d+)\)/;

test('et kall som VENTER når Chrome blir drept, avvises og sier hvordan den endte', async () => {
  const chrome = await Chrome.launch();
  try {
    const page = await chrome.open('about:blank');
    const henger = page.evaluate(() => new Promise<never>(() => {}));
    process.kill(chrome.pid, 'SIGTERM');
    await expect(henger).rejects.toThrow(BORTE);
  } finally {
    await chrome.close();
  }
});

test('et kall som SENDES etter at Chrome er drept, avvises med samme forklaring', async () => {
  const chrome = await Chrome.launch();
  try {
    const page = await chrome.open('about:blank');
    process.kill(chrome.pid, 'SIGTERM');
    await chrome.exited;
    await expect(page.evaluate(() => 1)).rejects.toThrow(BORTE);
    await expect(chrome.open('about:blank')).rejects.toThrow(/Chrome er borte/);
  } finally {
    await chrome.close();
  }
});

test('the browser ends with the process that started it, also when that one is killed', async () => {
  const owner = Bun.spawn(
    [process.execPath, '-e', `import { Chrome } from ${JSON.stringify(`${import.meta.dir}/chrome-cdp.ts`)}; console.log((await Chrome.launch()).pid); setInterval(() => {}, 1000);`],
    { stdout: 'pipe', stderr: 'ignore' },
  );
  let pid = 0;
  for await (const chunk of owner.stdout) { pid = Number(new TextDecoder().decode(chunk)); break; }
  const lives = () => { try { return process.kill(pid, 0); } catch { return false; } };
  expect(pid).toBeGreaterThan(0);
  expect(lives()).toBe(true);
  owner.kill('SIGKILL');
  await owner.exited;
  for (let i = 0; i < 50 && lives(); i++) await Bun.sleep(100);
  const left = lives();
  if (left) process.kill(pid, 'SIGKILL');
  expect(left).toBe(false);
});
