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

/**
 * `fetch` with one thing added: a page asked for with `?root=24px` has that root
 * font size from its first layout, as for a reader who has large text on the phone.
 *
 * Setting the size after the page is laid out is not the same. Once in about 200
 * loads Chrome does not look at a `@container` rule in rem again when the root
 * size changes, and that stopped a deploy (#409).
 */
export const withRootSize = (fetch: (req: Request) => Response | Promise<Response>) => async (req: Request) => {
  const url = new URL(req.url);
  const size = url.searchParams.get('root');
  if (!size) return fetch(req);
  url.searchParams.delete('root');
  return new HTMLRewriter()
    .on('head', { element: (head) => void head.append(`<style>html { font-size: ${size} !important; }</style>`, { html: true }) })
    .transform(await fetch(new Request(url, req)));
};
