# Jerusalem through the ages

`/jerusalem` (#622) is one hill seen from the Mount of Olives, and a handle through eleven times: Salem, the city of David,
Solomon, Hezekiah, the fire, the ruins, the return, Nehemiah, Herod, the year 70, and the city John saw. The handle is pulled,
stepped with the arrows or the buttons, or goes by itself once. Between two times the one becomes the other: houses are built
from one end of the city to the other, they burn, and they fall.

Without JavaScript the same page is a list of the times with a still picture of each. One who wants no movement has the handle
too, and goes straight from time to time.

## Where things live

- **`src/lib/jerusalem.ts`**: what is chosen by hand for each time, one line each (the format is over `CHOSEN`): the verse, the
  event on the timeline that has its year, its stop on the walk or in Holy Week, the temple one can walk into, and the chapters that
  lead here. Also the notes with their sources (`JERUSALEM_NOTES`), and the way in from a chapter or a story (`jerusalemFrom`).
- **`src/lib/dictionaries-jerusalem.ts`**: the texts in eight languages.
- **`public/js/jerusalem-world.js`**: the hill. `hill(t, time)` is everything that is there at the time `t`, from the back to the front, and
  `look(t, screen)` is where one stands. No document and no canvas: the page, the script and the tests use the same.
- **`assets/jerusalem.svg`**: what is drawn for this page alone. 0 0 is the foot.
- **`public/js/jerusalem.js`**: the handle, and the canvas. `painted.js` has what it shares with the rooms (`go-inside.md`): each drawing
  is made once as large as it is seen, and coloured again when the light changes.
- **`src/views/jerusalem.tsx`**, `src/routes/pages/jerusalem.tsx`, `public/css/jerusalem.css` (with `walk.css`, which has the look of the words).
- **`scripts/jerusalem-drawings.ts`** puts the drawings together (`public/img/jerusalem.svg`) and makes the still pictures. **Run it after every
  change** in the hill or in its drawings: `test/jerusalem.test.ts` says so when it is forgotten. `--look 390x420 --at 3.5,4` shows the
  hill at those times on a screen of that size.

## The hill

The picture is 1600 by 900 and looks west: south is to the left. The ground is the same all the time. The lower end of the ridge is the
city of David, its top is where the temple came, and the higher hill behind it is the western one.

- **Everything has `lives`**: from which time and to which. It comes on the way to the first and is gone after the last. `gone` is when what is
  left of it is cleared away. What ends at `fire` or `seventy` burns; what ends at another time is taken down.
- `quarter` is the houses of a part of the city, `wall` a wall with towers, `raised` a drawing that is built from the foot up.
- The same number gives the same house each time (`chance`), so nothing jumps while the handle is pulled.
- From Solomon to the year 70 one looks at the same place, so that what is seen to change is the city.
- **The people** (`PEOPLE`, `cast`) are there only at their own time: Abram and Melchizedek, David, Solomon, Hezekiah and Isaiah, those who
  mourn, those who came home, Nehemiah on his donkey, Jesus with the four who asked him (Mark 13:3), those who flee, John and the angel.
  No faces, as everywhere.
- **The sun is seen in the evening only**, because one looks west.
- The words over the sky are dark on a light sky and white on a dark one, and the sky is made as much lighter or darker as they need
  (`words` in `jerusalem.js`).

## What is said

- `jeru.is.*` says what has changed, and nothing the verse says already. What is not in the Bible has a note at the end of the page with a
  source the reader can open. What is not certain says so: where the first town lay, where Solomon's own house stood, how old the wall on the
  western hill is, and where Nehemiah's wall went. Look it up before you write it.
- The years are the timeline's own. The ruins last from the one to the other.
- The buildings are larger beside the hill than they were, and the page says so.

## When you change it

Measure on a phone and on a wide screen, and at 24 px letters: the widths in `jerusalem.css` are container queries, so they follow the size of the
letters. All the times share one place on the page (`grid-area: 1 / 1`), so that the picture keeps its height when the words change.
