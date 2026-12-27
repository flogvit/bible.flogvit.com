# The settings (`/innstillinger`, #397)

`src/routes/pages/settings.tsx` (the page as it is before any choice),
`public/js/settings.js` (the choices), `public/css/settings-page.css`. The rows other pages
share (`.set-language`, `.set-switch`, `.set-row`, `.set-title`, `.set-note`) are in
`settings.css`.

## To add a choice

1. Give the field `data-setting="<key>"` in the group it belongs to. The key is a path in
   `bible-settings` (`searchResultTypes.stories`), the same one the other scripts read.
2. A checkbox that is on by default is rendered `checked`. That is the only place its standard
   is written: the script reads it from the page before it fills the fields.
3. The name goes in the dictionary in eight languages.
4. If the page beside the choices should go to a place for it, add it in `preview.point()`.
5. Add the key to the list in `test/settings-page.test.ts`.

## Rules

- **A choice shows what it does before the reader leaves.** On a phone the sample at the top
  does (two verses, `sampleVerses()` in `bible.ts`). From 68.75em the page itself stands beside
  the choices, in an `inert` frame, and goes to what was changed.
- **Nobody reads in the frame.** `reading.js` keeps no place, asks nothing and marks no chapter
  when `window.frameElement` is set. A new script that stores by itself on a page the frame
  shows needs the same.
- **The sample decides which book the frame opens.** An edition without John has Genesis, so
  the frame is moved only after `paint()` has resolved.
- **The page works without JavaScript**: the lists of editions are `<select>`s, and the buttons
  that open the sheets are shown by the script.
- **The edition in use is never hidden** from the list, also when its language is turned off.
- «Put everything back» removes the keys of this page and nothing else in `bible-settings`.
  Undo is there until the page is left.
