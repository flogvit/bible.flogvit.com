// Copy the address of the MCP server (/mcp).

import { readStrings } from './locale.js';

const t = readStrings(document.body);
const button = document.querySelector('[data-mcp-copy]');
const address = document.querySelector('[data-mcp-address]').textContent;
button.hidden = false;
button.addEventListener('click', async () => {
  const said = await navigator.clipboard.writeText(address).then(() => 'fl.copied', () => 'fl.copyFailed');
  button.querySelector('span').textContent = t(said);
});
