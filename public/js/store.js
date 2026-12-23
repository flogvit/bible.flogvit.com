// JSON i localStorage, delt av øyene. Ingen side-effekter ved import.
//
// Skriv går gjennom `localStorage.setItem` slik den står ved KALLET — altså via
// plus.js' gate og sync.js' endringsfangst, som begge patcher den.

export function readJSON(key, fallback = null) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJSON(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Kvote full eller skrivesperret (gratisbruker, plus.js) — tilstanden
    // lever videre i minnet for denne sidevisningen.
  }
}

/**
 * Whether a switch in the settings is on: everything is, until the reader turns
 * it off. The church year was two switches, one for the day and one for its
 * readings (#353); it is off for the reader who had turned both off.
 */
export function settingOn(settings, name) {
  const value = name.split('.').reduce((o, k) => o?.[k], settings);
  if (value === undefined && name === 'showChurchYear') return settings?.showTodaysDay !== false || settings?.showReadingTexts !== false;
  return value !== false;
}
