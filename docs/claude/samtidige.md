# Who lived at the same time (`/tidslinje/samtidige`, #486)

Nine times under each other, from Adam to the last apostle, with a bar for each life.
Each time has a slider; a name opens a card with everyone that person lived at the same
time as, and the verse where the Bible tells that they met.

## Where things live

- **`src/lib/lifetimes.ts`**: the years, the times, the meetings and the chain, written by hand.
  The figure at Genesis 5 (`LIVES` in `chapter-figures.tsx`) reads its ten from here.
- **`public/js/life-years.js`**: the arithmetic, for the server and the page.
- **`src/views/lifetimes.tsx`**, **`public/js/lifetimes.js`**, **`public/css/lifetimes.css`**.
- **`src/lib/dictionaries-lifetimes.ts`**: the texts in eight languages.

## Everyone else

`/tidslinje/samtidige/:era` has everyone we have a page for, about 1850: those above first,
then the others. Nobody writes their years. **`src/lib/lifetimes-rest.ts`** works them out
from the persons in the database, in this order: a sibling, parent or child with years by
hand, the `lifespan` on the page, the family of those again. Who has none of it is named
under «Also from this time, without a year», by `era`. Groups, angels and idols (`kind`)
are not there. A new person in free-bible is on the page after the import.

The years of such a life are never shown as an age or as so many years together, only as
«roughly the same time».

## A new person or meeting

One line: `id mark from to`. `=` the Bible gives the age, `~` roughly, `:` only the years
we meet them: the life around those is drawn as an outline, thirty years before and to the
age of 65 unless `BORN`, `ENDS` or `ABOUT_BORN` says better. A meeting is `id id book chapter verses`, in osnb's numbering, and the verse
itself must say that they met. Then `bun test test/lifetimes.test.ts`.

## Rules

- **The years follow the timeline** (Abraham called 2091 BC, the exodus 1446 BC). Change
  one there, and change it here.
- **Abraham was born when Terah was 130** (Genesis 11:32 and 12:4, Acts 7:4), not 70. With 70,
  Noah and Abraham would have lived at the same time; with 130 they did not.
- **Years before Abraham are counted from Adam**, never shown as BC.
- **Between Joseph and Moses there is nobody.** Exodus 6 gives the ages of Levi, Kohath and
  Amram, but not when they were born, so the chain ends with Joseph.
- **Nobody is said to have died**: Enoch and Elijah were taken up, and Jesus is alive.
- **Without JavaScript** it is the bars and the names, and a name leads to the person's page.
