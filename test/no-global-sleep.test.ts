// A test must not replace Bun.sleep (#471): when it runs out of time the replacement
// stays, and every loop that waits with it goes round without a stop. One took 75 GB.

import { expect, test } from 'bun:test';
import { Glob } from 'bun';
import path from 'node:path';

const ROOT = path.join(import.meta.dir, '..');

test('no test replaces Bun.sleep', async () => {
  const found: string[] = [];
  for await (const file of new Glob('{test,mcp/test}/**/*.ts').scan(ROOT)) {
    if (file.endsWith('no-global-sleep.test.ts')) continue;
    if (/spyOn\(\s*Bun\s*,\s*['"]sleep['"]|Bun\.sleep\s*=[^=]/.test(await Bun.file(path.join(ROOT, file)).text())) found.push(file);
  }
  expect(found).toEqual([]);
});
