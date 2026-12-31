// A Chrome that says nothing at all when it starts is started once more (#607). One
// such start turned a whole release red with every other test green.

import { afterAll, expect, setDefaultTimeout, test } from 'bun:test';
import { chmodSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { Chrome, findChrome, SilentChrome, startAgainIfSilent } from './chrome-cdp.ts';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const CHROME_BIN = process.env.CHROME_BIN;
const dir = mkdtempSync(join(tmpdir(), 'silent-chrome-'));
afterAll(() => {
  if (CHROME_BIN === undefined) delete process.env.CHROME_BIN;
  else process.env.CHROME_BIN = CHROME_BIN;
  rmSync(dir, { recursive: true, force: true });
});

test('silent once: started again, with a warning', async () => {
  const said: string[] = [];
  let starts = 0;
  const got = await startAgainIfSilent(async () => {
    if (++starts === 1) throw new SilentChrome('silent.');
    return 'browser';
  }, (m) => void said.push(m));
  expect([got, starts, said.length]).toEqual(['browser', 2, 1]);
});

test('silent twice, or any other error: an error, and no more starts than that', async () => {
  for (const [err, most] of [[new SilentChrome('silent.'), 2], [new Error('another'), 1]] as const) {
    let starts = 0;
    await expect(startAgainIfSilent(async () => { starts++; throw err; }, () => {})).rejects.toBe(err);
    expect(starts).toBe(most);
  }
});

test('a program that stands still the first time is stopped, and the browser of the second start measures', async () => {
  const bin = join(dir, 'chrome');
  writeFileSync(bin, `#!/bin/sh\nif [ ! -e '${dir}/pid' ]; then echo $$ > '${dir}/pid'; exec sleep 300; fi\nexec '${await findChrome()}' "$@"\n`);
  chmodSync(bin, 0o755);
  process.env.CHROME_BIN = bin;
  const second = await Chrome.launch();
  const page = await second.open('about:blank');
  expect(await page.evaluate(() => 1 + 1)).toBe(2);
  await second.close();
  const pid = Number(await Bun.file(join(dir, 'pid')).text());
  expect(() => process.kill(pid, 0)).toThrow();
});
