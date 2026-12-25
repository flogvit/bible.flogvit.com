/**
 * The person API as it is mounted in `api/server.ts`, in a process of its own,
 * for `person-ids.test.ts`. Reads `data/bible.db` under the working directory,
 * like production, and prints the port it got.
 *
 * A process of its own because `mock.module` is shared by the whole
 * `bun test api` run (see `bible-stub.ts`): in there `src/lib/bible` can be
 * another file's stand-in. `better-sqlite3` is a native module bun does not
 * load, and the deploy's test gate installs without build scripts, so bun's
 * own SQLite stands in for the driver.
 */
import { Database } from 'bun:sqlite';
import { plugin } from 'bun';
import express from 'express';

class ReadOnlyDatabase extends Database {
  constructor(path: string) {
    // `immutable`: a WAL database copied without its -shm cannot be opened read-only otherwise.
    super(`file:${path}?immutable=1`, { readonly: true });
  }
}

plugin({
  name: 'better-sqlite3 on bun:sqlite',
  setup(build) {
    build.module('better-sqlite3', () => ({ exports: { default: ReadOnlyDatabase }, loader: 'object' }));
  },
});

const { personsRouter } = await import('../routes/persons');

const app = express();
app.use('/api/persons', personsRouter);
const server = app.listen(0, '127.0.0.1', () => {
  const address = server.address();
  console.log(typeof address === 'object' && address ? address.port : 0);
});
