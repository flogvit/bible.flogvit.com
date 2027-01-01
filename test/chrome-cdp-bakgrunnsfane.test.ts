// A tab behind another tab gets the CPU too (#305, the same as
// flogvit-image#263).
//
// `tilgjengelighet.test.ts` measures in two tabs. Chrome runs the renderer of
// the one that is not in front at background priority on macOS, and on a Mac
// where other jobs take the CPU it got none for 30 s and more: «Siden ble aldri
// stabil» and «CDP-tidsavbrudd: Runtime.evaluate», on main as well as here. The
// deploy runs the same gate, so the red test held a security patch back.

import { expect, test } from 'bun:test';
import { Chrome } from './chrome-cdp.ts';

test('a hidden tab runs as if it were in front: no backgrounding, no timer throttling', async () => {
  const chrome = await Chrome.launch();
  try {
    // The flags the browser runs with. The headless shell has no `chrome://version`.
    const commandLine = await Bun.$`ps -ww -o command= -p ${chrome.pid}`.text();
    expect(commandLine).toContain('--disable-renderer-backgrounding');
    expect(commandLine).toContain('--disable-backgrounding-occluded-windows');
    expect(commandLine).toContain('--disable-background-timer-throttling');

    const behind = await chrome.open('about:blank');
    await chrome.open('about:blank');
    // The tab really is hidden, or the measurement below proves nothing. In the headless shell no tab is ever hidden.
    expect(await behind.evaluate(() => document.visibilityState)).toBe(commandLine.includes('chrome-headless-shell') ? 'visible' : 'hidden');
    // Five chained 10 ms timers: throttled, each waits for Chrome's one wakeup a second.
    const ms = await behind.evaluate(async () => {
      const t0 = performance.now();
      for (let i = 0; i < 5; i++) await new Promise((r) => setTimeout(r, 10));
      return performance.now() - t0;
    });
    expect(ms).toBeLessThan(1000);
  } finally {
    await chrome.close();
  }
}, 60_000);
