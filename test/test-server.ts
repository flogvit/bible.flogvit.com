/**
 * The one way a test starts an HTTP server (#355): on 127.0.0.1, called at
 * `server.url`.
 *
 * `Bun.serve` without a hostname listens on every address, and macOS then hands
 * it a port another program already holds on 127.0.0.1 alone, such as a local
 * proxy. A call to `localhost` can reach that program: it stopped a deploy with
 * 407 from a server that was not ours. Bound to 127.0.0.1, a held port is
 * EADDRINUSE and never one the system picks. `localhost` in the address would
 * bring the fault back, since it can be ::1 first. Browsers treat 127.0.0.1 as a
 * secure context, so service workers run.
 */
export function startServer(options: {
  fetch: (req: Request) => Response | Promise<Response>;
  idleTimeout?: number;
  /** Any free port, unless a test is about one port. */
  port?: number;
}) {
  return Bun.serve({ port: 0, ...options, hostname: '127.0.0.1' });
}
