// What a field holds is saved: it becomes the field's default (#381).
//
// ny-versjon.js asks once more before it reloads a page with a field that differs
// from its default. A field a script fills with what the reader has saved differs
// too, and so does a <select> filled by a script. Call it with the fields just
// filled or just stored, never with a whole page: a note half written beside them
// is not saved.
//
// A file of its own: Safari before 16.4 has no import map, and could meet an older
// copy of a shared module without this in it (#375).

/** @param {Iterable<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>} fields */
export function markSaved(fields) {
  for (const field of fields) {
    if (field.tagName === 'SELECT') {
      const chosen = field.selectedIndex;
      [...field.options].forEach((o, i) => (o.defaultSelected = i === chosen));
    } else if (field.type === 'checkbox' || field.type === 'radio') field.defaultChecked = field.checked;
    else field.defaultValue = field.value;
  }
}
