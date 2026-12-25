/**
 * Which person an id means, and which relations lead to one (#151).
 *
 * Persons are stored under `persons.name`, but the API hands out the `id`
 * inside the content, and in 70 rows the two differ (`joram` holds
 * `joram-juda`). Relations use either, sometimes with an ø or an id that has
 * since been renamed, and most of the dead ones name a person we do not have.
 * The lookup and the relations share this one rule, so the API never hands out
 * an id it answers 404 on itself.
 *
 * Every step is an exact hit. It never guesses: `josef` is none of the
 * `josef-*` we have.
 */

/**
 * Ids renamed in free-bible that relations here still use, each checked against
 * both persons' texts. Left out on purpose: `na'ama` (Tubal-Cain's sister;
 * `naama` here is Solomon's wife), `kongen-av-bela` (`bela` here is a king of
 * Edom) and `skevas-sonn-1..7` (seven sons, one entry for the group).
 */
export const RENAMED_PERSON_IDS = new Map([
  ['agrippa-ii', 'herodes-agrippa-ii'],
  ['akira', 'ahira'],
  ['israelittisk-tjenestepike', 'naamans-kones-tjenestepike'],
  ['manoahs-hustru', 'samsons-mor'],
  ['nehusta-mor', 'nehusjta'],
  ['potifars-kone', 'potifers-hustru'],
]);

/** Every id a person has, to the `persons.name` of the row. A row's own name wins over another row's id. */
export function buildPersonIndex(rows: { name: string; id: string }[]): Map<string, string> {
  return new Map([
    ...rows.map((r): [string, string] => [r.id, r.name]),
    ...rows.map((r): [string, string] => [r.name, r.name]),
  ]);
}

/** The `persons.name` an id leads to, or undefined when it is nobody we have. */
export function resolvePersonId(index: Map<string, string>, id: string): string | undefined {
  return (
    index.get(id) ??
    index.get(RENAMED_PERSON_IDS.get(id) ?? '') ??
    index.get(id.replace(/ø/g, 'o').replace(/æ/g, 'ae').replace(/å/g, 'a'))
  );
}

interface Relations {
  family?: {
    father?: string | null;
    mother?: string | null;
    siblings?: string[];
    spouse?: string | null;
    children?: string[];
  };
  relatedPersons?: string[];
}

/** The person without the relations that lead to nobody. Everything else stands. */
export function keepLiveRelations<P extends Relations>(person: P, isPerson: (id: string) => boolean): P {
  const live = { ...person };
  if (person.family) {
    live.family = Object.fromEntries(
      Object.entries(person.family).map(([relation, ids]) => [
        relation,
        Array.isArray(ids) ? ids.filter(isPerson) : ids && isPerson(ids) ? ids : null,
      ]),
    );
  }
  if (person.relatedPersons) live.relatedPersons = person.relatedPersons.filter(isPerson);
  return live;
}
