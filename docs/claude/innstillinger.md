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

## The language (#452)

The language is `bible.lang` in `fv-prefs`, and on the account for a signed-in reader
(`portal/PREFS.md`). Empty is «Follow the FLOGVIT account», which is `lang` there.

- **The choice goes before the address** (the owner). `followChosenLanguage()` in
  `src/lib/chosen-language.ts` sends a page visit to the chosen language with a 302. Without
  a choice the address decides, so crawlers and new readers see what the link says.
- **It stands twice in `app.ts`**: before the page cache for a reader without a session, and
  after the session for one who has it. The account decides there, not the cookie.
- **Choosing a language lets the edition follow it** (`bible.edition` is emptied). The edition
  can be chosen by itself afterwards.
- **An account without `lang` has not chosen.** konto wrote `nb` for everyone until #452, so
  such a `lang` is taken out of the cookie.
- «Put everything back» leaves the language alone: the page would leave, and undo with it.
