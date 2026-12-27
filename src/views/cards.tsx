// Cards with rows that open where they stand (public/css/cards.css): for a page
// that is mostly text, on the colours of its book. Works without JavaScript.

import type { Child } from 'hono/jsx';
import { Icon } from './icons.tsx';

export const CARDS_CSS = 'cards.css';

export function CardPage({ children }: { children: Child }) {
  return <div class="card-page">{children}</div>;
}

export const Folds = ({ id, children }: { id?: string; children: Child }) => <div class="set-groups" id={id}>{children}</div>;

/** One row. An address that ends in `#id` opens it: the browser looks inside a closed `<details>`. */
export function Fold({ id, name, line, open, children }: { id?: string; name: Child; line?: Child; open?: boolean; children: Child }) {
  return (
    <details class="set-group" open={open}>
      <summary class="set-line">
        <span class="set-what">
          <h2 class="set-name">{name}</h2>
          {line && <span class="set-sub">{line}</span>}
        </span>
        <Icon name="down" size={17} />
      </summary>
      <div class="card-text" id={id}>{children}</div>
    </details>
  );
}
