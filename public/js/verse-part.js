// Made by scripts/build-verse-part.ts from KVN's ukvn-text-slicer.ts (bef20fa50f9e2e67). Do not edit.
export function sliceVersePart(text, part, totalParts, refTexts) {
  if (part === 0)
    return text;
  if (part > totalParts)
    return "";
  if (refTexts && refTexts.length === totalParts) {
    return splitByReference(text, part, refTexts);
  }
  const heading = leadingHeading(text);
  if (heading && totalParts > 1) {
    if (part === totalParts)
      return text.slice(heading.length).trim();
    return splitBySentences(heading.trim(), part, totalParts - 1);
  }
  return splitBySentences(text, part, totalParts);
}
export function divideVerse(text, count, own = 0, joined = false) {
  const pieces = Array.from({ length: count }, (_, i) => count > 1 ? sliceVersePart(text, i + 1, count) : text);
  const sentences = breaksOf(text, SENTENCE_BREAK).length - 1;
  if (count > 1 && (pieces.filter(Boolean).length < 2 || joined && sentences !== count))
    return pieces.map((_, i) => i === own ? text : "");
  return pieces;
}
function splitByReference(text, part, refTexts) {
  const boundaries = [0];
  for (let i = 1;i < refTexts.length; i++) {
    const searchStart = boundaries[boundaries.length - 1] + 1;
    const needle = refTexts[i].slice(0, 20).trim();
    const pos = text.indexOf(needle, searchStart);
    if (pos >= 0) {
      boundaries.push(pos);
    } else {
      boundaries.push(Math.round(text.length * i / refTexts.length));
    }
  }
  boundaries.push(text.length);
  const start = boundaries[part - 1];
  const end = boundaries[part];
  return text.slice(start, end).trim();
}
function leadingHeading(text) {
  const m = /^\s*(?:[（(][^（()）]*[）)]|\{[^{}]*\})\s*/.exec(text);
  if (!m || m[0].length >= text.trimEnd().length)
    return null;
  return m[0];
}
const SENTENCE_BREAK = /(?<=[.!?»])\s+(?=[\p{Lu}«])|(?<=[。！？][\s」』）)]*)(?=[^\s」』）)])|(?<=[.!?؟۔][\u200e\u200f]?)\s+(?=[\u200e\u200f]*[\p{Script=Arabic}\p{Script=Hebrew}\p{Script=Syriac}])/gu;
function breaksOf(text, at) {
  const breaks = [0];
  for (const m of text.matchAll(at)) {
    const start = m.index + m[0].length;
    if (start > breaks[breaks.length - 1])
      breaks.push(start);
  }
  if (breaks[breaks.length - 1] < text.length)
    breaks.push(text.length);
  return breaks;
}
const CLAUSE_BREAKS = [/(?<=:)\s+(?=[\p{Lu}«“‘"¿¡])|(?<=：)\s*/gu, /(?<=[;؛])\s+|(?<=；)\s*/gu];
export function sliceReadingPart(text, part, totalParts) {
  if (part > 0 && part <= totalParts && breaksOf(text, SENTENCE_BREAK).length === 2) {
    const breaks = CLAUSE_BREAKS.map((at) => breaksOf(text, at)).find((b) => b.length === totalParts + 1);
    if (breaks)
      return text.slice(breaks[part - 1], breaks[part]).trim();
  }
  return sliceVersePart(text, part, totalParts);
}
function splitBySentences(text, part, totalParts) {
  const breaks = breaksOf(text, SENTENCE_BREAK);
  const segments = breaks.length - 1;
  if (segments <= 1 && totalParts > 1) {
    return part === 1 ? text : "";
  }
  const segsPerPart = segments / totalParts;
  const startSeg = Math.round((part - 1) * segsPerPart);
  const endSeg = Math.round(part * segsPerPart);
  const startPos = breaks[startSeg] ?? 0;
  const endPos = breaks[endSeg] ?? text.length;
  return text.slice(startPos, endPos).trim();
}
