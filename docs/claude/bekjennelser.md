# Confessions of the churches (#668)

`/bekjennelser` has all of them, `/bekjennelser/<id>` one, and `/bekjennelser/side-om-side` what each says
about the same subject (`?med=<id>,<id>` chooses; an address with it is `noindex`).

- **The text is ours.** Each is translated from the original, which is in the file beside every sentence
  and at the foot of the page. No translation of others is copied.
- The data is free-bible's `generate/confessions/<language>/<id>.json`, in the table `confessions`.
  Every sentence has one `subject`; the list is `SUBJECTS` in `src/lib/confessions.ts` and in
  free-bible's `tests/confessions.test.ts`. What is said about all the time comes first in it, so the page
  side by side does not open with empty columns. A new subject needs `conf.about.<subject>` in
  `dictionaries-confessions.ts`.
- `west` is what the western churches say where the Greek text differs (the Nicene Creed).
- Written in nb, nn and en (`CONFESSIONS_LOCALES`): in the menu there only, and in the sitemaps there only.
  The other languages answer with the English text, and the page says so.
- **A new confession:** the three files in free-bible, `bun test tests/confessions.test.ts` there, and the
  import here. Nothing in the code names the single confession. Tradition other than `felles` needs a
  heading of its own on the list.
