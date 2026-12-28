// The songs, films and games the reader has switched off (#443) are taken off the
// page: the rows of the chapter and of a verse, and those of a story, a theme and a
// person. A game stands on the card of the film it belongs to.

/**
 * @param {Record<string, any> | null} settings
 * @param {ParentNode} [root]
 */
export function hideMediaTurnedOff(settings, root = document) {
  const on = (name) => settings?.[name] !== false;
  if (!on('showSongs')) root.querySelectorAll('[data-media="songs"]').forEach((row) => row.remove());
  const films = on('showFilms');
  const games = on('showGames');
  if (films && games) return;
  for (const row of root.querySelectorAll('[data-media="films"]')) {
    if (films) {
      row.querySelectorAll('.film-play').forEach((game) => game.remove());
      continue;
    }
    if (games) row.querySelectorAll('.film').forEach(gameAlone);
    const left = row.querySelectorAll('.film');
    if (!games || left.length === 0) {
      row.remove();
      continue;
    }
    row.querySelector('[data-media-title]').textContent = row.dataset.games;
    row.querySelector('[data-media-count]').textContent = ` ${left.length}`;
    row.querySelector('[data-media-line]')?.replaceChildren([...left].map((film) => film.querySelector('.film-title').textContent).join(' · '));
  }
}

/** The card without its film: what it is about, and the way to the game. */
function gameAlone(card) {
  if (!card.querySelector('.film-play')) return card.remove();
  const text = card.querySelector('.film-text');
  text.querySelector('.film-go').remove();
  text.querySelector('.film-meta').lastChild.remove(); // how long the film is
  card.querySelector('.film-watch').replaceWith(text);
}
