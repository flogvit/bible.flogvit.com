// A change made while a sync is under way, on top of the server's answer (#155).
// The whole way through the browser is in sync-ny-enhet.test.ts.

import { describe, expect, test } from 'bun:test';
// @ts-expect-error — client module without types
import { replayChange } from '../public/js/replay-change.js';

const topic = (id: string, name = id) => ({ id, name });

describe('replayChange', () => {
  test('nothing changed: the server as it is', () => {
    expect(replayChange({ a: 1 }, { a: 1 }, { a: 2 })).toEqual({ a: 2 });
  });

  test('a device that had nothing adds to what the server has', () => {
    const now = { topics: [topic('new')], itemTopics: [] };
    const server = { topics: [topic('old')], itemTopics: [{ itemType: 'verse', itemId: '1-1-1', topicId: 'old' }] };
    expect(replayChange(null, now, server)).toEqual({ ...server, topics: [topic('old'), topic('new')] });
  });

  test('one setting changed: the others are the server\'s', () => {
    expect(replayChange({ size: 16, mode: 'a' }, { size: 20, mode: 'a' }, { size: 16, mode: 'b', extra: 1 })).toEqual({
      size: 20,
      mode: 'b',
      extra: 1,
    });
  });

  test('removed and edited items, among items from another device', () => {
    const before = [topic('x'), topic('y'), topic('z')];
    const now = [topic('x', 'renamed'), topic('z')];
    const server = [topic('x', 'theirs'), topic('y'), topic('z'), topic('w')];
    expect(replayChange(before, now, server)).toEqual([topic('x', 'renamed'), topic('z'), topic('w')]);
  });

  test('an item without an id is found also when the server gives its keys in another order', () => {
    const link = { bookId: 1, chapter: 2, verse: 3, topicId: 't' };
    const reordered = { verse: 3, bookId: 1, topicId: 't', chapter: 2 };
    expect(replayChange([link], [], [reordered])).toEqual([]);
  });

  test('a removed key is removed, and an emptied list only loses what was in it', () => {
    expect(replayChange({ a: 1, b: 2 }, { b: 2 }, { a: 1, b: 2, c: 3 })).toEqual({ b: 2, c: 3 });
    expect(replayChange(['s'], [], ['s', 't'])).toEqual(['t']);
  });

  test('the server has nothing: the local value', () => {
    expect(replayChange(null, [topic('a')], null)).toEqual([topic('a')]);
  });
});
