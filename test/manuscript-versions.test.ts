// The versions of a manuscript (#657). The same as ManuscriptTests in the apps: one reads what the other has kept.

import { describe, expect, test } from 'bun:test';
// @ts-expect-error — shared client module without types
import { contentOf, copyOf, dropHeld, heldLine, heldOf, hold, keep, keptOf, newManuscript, putHeld, setContent, writeOn } from '../public/js/manuscript-versions.js';

type Held = { id: string; date: string; location?: string; event?: string; notes?: string };
type Version = { id: string; name: string; content: string; createdAt: number; locked: boolean; presentations?: Held[] };
type Kept = { version: Version; at: number };

const written = (content: string) => {
  const dev = { ...newManuscript(1000), title: 'Hyrden' };
  setContent(dev, content, 1000);
  return dev;
};
const held = (id: string, date: string, location = ''): Held => ({ id, date, location, event: '', notes: '' });
const names = (dev: unknown) => keptOf(dev).map((k: Kept) => k.version.name);

describe('the versions of a manuscript', () => {
  test('what is kept stays as it was, and one writes on in a copy', () => {
    const dev = written('First');
    keep(dev, 'Bergen', 2000);
    setContent(dev, 'Second', 3000);
    keep(dev, 'Oslo', 4000);
    setContent(dev, 'Third', 5000);
    expect(contentOf(dev)).toBe('Third');
    expect(keptOf(dev).map((k: Kept) => [k.version.name, k.version.content, k.at])).toEqual([['Oslo', 'Second', 4000], ['Bergen', 'First', 2000]]);
    expect(dev.versions.filter((v: Version) => !v.locked)).toHaveLength(1);
    expect(dev.updatedAt).toBe(4000);
  });

  test('held twice with the same text is one version with two places, and the last is first', () => {
    const dev = written('First');
    hold(dev, held('a', '2027-03-14', 'Bergen'), '14 March', 2000);
    hold(dev, held('b', '2027-04-01', 'Oslo'), '1 April', 3000);
    expect(names(dev)).toEqual(['14 March']);
    setContent(dev, 'Changed', 4000);
    hold(dev, held('c', '2027-05-01'), '1 May', 5000);
    expect(names(dev)).toEqual(['1 May', '14 March']);
    expect(heldOf(dev).map((h: Held) => h.id)).toEqual(['c', 'b', 'a']);
  });

  test('when it was held can be changed and taken away, and what others have put there stays', () => {
    const dev = written('First');
    hold(dev, { ...held('a', '2027-03-14'), seats: 40 } as Held, 'x', 2000);
    const [{ version }] = keptOf(dev);
    putHeld(dev, version.id, held('a', '2027-03-15', 'Bergen'), 3000);
    expect(heldOf(dev)).toEqual([{ ...held('a', '2027-03-15', 'Bergen'), seats: 40 }]);
    dropHeld(dev, version.id, 'a', 4000);
    expect(heldOf(dev)).toEqual([]);
  });

  test('to write on from an old one keeps what stood there, once', () => {
    const dev = written('First');
    keep(dev, 'one', 2000);
    const first = dev.versions[0].id;
    setContent(dev, 'Second', 3000);
    writeOn(dev, first, 'before', 4000);
    expect([contentOf(dev), names(dev)]).toEqual(['First', ['before', 'one']]);
    writeOn(dev, dev.versions[1].id, 'again', 5000);
    expect([contentOf(dev), names(dev)]).toEqual(['Second', ['before', 'one']]);
  });

  test('a copy is a manuscript of its own, with the text of the version and nothing of the rest', () => {
    const dev = { ...written('First'), tags: ['påske'], type: 'preken' };
    hold(dev, held('a', '2027-03-14'), 'one', 2000);
    setContent(dev, 'Second', 3000);
    const own = copyOf(dev, dev.versions[0].id, 'Hyrden (kopi)', 4000);
    expect([contentOf(own), own.title, own.tags, own.type, own.id]).toEqual(['First', 'Hyrden (kopi)', ['påske'], 'preken', 'dev-4000']);
    expect(own.slug).toStartWith('hyrden-kopi-');
    expect([keptOf(own), heldOf(own)]).toEqual([[], []]);
  });

  test('what the old site wrote can be read: no time it was held, or only a date', () => {
    const dev = { id: 'd', createdAt: 1, versions: [{ id: 'v', name: '', content: 'x', createdAt: 1, locked: true }] };
    expect([contentOf(dev), heldOf(dev), names(dev)]).toEqual(['x', [], ['']]);
    expect(contentOf({})).toBe('');
    expect(heldLine({ date: '2027-03-14', event: 'Påske' }, (d: string) => d)).toBe('2027-03-14, Påske');
  });
});
