// Two that write at once can lock each other out, and MySQL undoes all of one of
// them (#600). A statement that stands alone is run again; one inside a transaction
// is not, since the rest of the transaction is undone with it.
//
// Requires the local DB (DBngin :3326).

import { afterAll, beforeAll, beforeEach, expect, setDefaultTimeout, test } from 'bun:test';
import type { SQL } from 'bun';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { closeSql, getSql, isDeadlock, retryDeadlock } from '../src/lib/db.ts';
import { ensureSchema } from '../src/lib/schema.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

beforeAll(async () => {
  await getSql()`CREATE TABLE IF NOT EXISTS test_deadlock (id INT PRIMARY KEY, n INT NOT NULL)`;
});
beforeEach(async () => {
  const sql = getSql();
  await sql`DELETE FROM test_deadlock`;
  for (let id = 1; id <= 20; id++) await sql`INSERT INTO test_deadlock VALUES (${id}, 0)`;
});
afterAll(async () => {
  await getSql()`DROP TABLE test_deadlock`;
  await closeSql();
});

/** `small` takes row 1 and waits for row 2, which a larger transaction holds; that one then asks for row 1. MySQL undoes the smaller. */
async function meet(small: (sql: SQL) => Promise<unknown>): Promise<PromiseSettledResult<unknown>> {
  const sql = getSql();
  let outcome!: Promise<PromiseSettledResult<unknown>[]>;
  await sql.begin(async (tx) => {
    await tx`UPDATE test_deadlock SET n = n + 1 WHERE id >= 2`;
    outcome = Promise.allSettled([small(sql)]);
    await Bun.sleep(300);
    await tx`UPDATE test_deadlock SET n = n + 1 WHERE id = 1`;
  });
  return (await outcome)[0]!;
}
const counts = async () => ((await getSql()`SELECT n FROM test_deadlock WHERE id <= 3 ORDER BY id`) as { n: number }[]).map((r) => r.n);

test('a statement that stands alone is run again, and counts once', async () => {
  const result = await meet(async (sql) => sql`UPDATE test_deadlock SET n = n + 10 WHERE id IN (1, 2)`);
  expect(result.status).toBe('fulfilled');
  expect(await counts()).toEqual([11, 11, 1]);
});

test('a transaction gets the error: its earlier statements are undone too', async () => {
  const result = await meet((sql) => sql.begin((tx) => tx`UPDATE test_deadlock SET n = n + 10 WHERE id IN (1, 2)`));
  expect(result.status === 'rejected' && isDeadlock(result.reason)).toBe(true);
  expect(await counts()).toEqual([1, 1, 1]);
});

test('another error is not tried again, and a deadlock not for ever', async () => {
  let tries = 0;
  const fail = (errno: number) => retryDeadlock(() => { tries++; throw Object.assign(new Error('x'), { errno }); });
  await expect(fail(1062)).rejects.toThrow('x');
  expect(tries).toBe(1);
  tries = 0;
  await expect(fail(1213)).rejects.toThrow('x');
  expect(tries).toBe(5);
});

test('the schema can be updated by several at once', async () => {
  await Promise.all([1, 2, 3].map(() => ensureSchema(getSql())));
});
