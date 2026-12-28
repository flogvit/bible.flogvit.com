// Writes public/js/verse-part.js: KVN's own rule for dividing the text of a verse
// (`divideVerse`), for the browser (#424). A reader's own translation never leaves
// their device, so the browser has to divide it, and by the same rule as the import.
//
//   bun scripts/build-verse-part.ts
//
// test/own-chapter.test.ts is red when the file is older than the KVN we have.
import { join } from 'node:path';

const root = join(import.meta.dir, '..');
export const VERSE_PART_FILE = join(root, 'public/js/verse-part.js');

export async function verseSlicer(): Promise<string> {
  const source = await Bun.file(join(root, 'node_modules/@free-bible/kvn/src/ukvn-text-slicer.ts')).text();
  const hash = new Bun.CryptoHasher('sha256').update(source).digest('hex').slice(0, 16);
  return `// Made by scripts/build-verse-part.ts from KVN's ukvn-text-slicer.ts (${hash}). Do not edit.\n${new Bun.Transpiler({ loader: 'ts' }).transformSync(source)}`;
}

if (import.meta.main) await Bun.write(VERSE_PART_FILE, await verseSlicer());
