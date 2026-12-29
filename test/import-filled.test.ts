// Nynorsk goes out step by step (#467): the import fills what is not translated with bokmål.

import { expect, test } from 'bun:test';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileIn, filled } from '../scripts/import-utils.ts';

const root = fs.mkdtempSync(path.join(os.tmpdir(), 'filled-'));
const put = (file: string) => {
  fs.mkdirSync(path.dirname(path.join(root, file)), { recursive: true });
  fs.writeFileSync(path.join(root, file), '{}');
};
['nb/adam.json', 'nb/eva.json', 'nn/adam.json', 'en/adam.json'].forEach(put);

test('nynorsk has everybody, each from where it is best', () => {
  const nn = path.join(root, 'nn');
  expect(filled(nn, '.json').sort()).toEqual(['adam.json', 'eva.json']);
  expect(fileIn(nn, 'adam.json')).toBe(path.join(nn, 'adam.json'));
  expect(fileIn(nn, 'eva.json')).toBe(path.join(root, 'nb/eva.json'));
});

test('no other language is filled, and bokmål is not filled with nynorsk', () => {
  put('nn/only-here.json');
  expect(filled(path.join(root, 'en'), '.json')).toEqual(['adam.json']);
  expect(filled(path.join(root, 'nb'), '.json').sort()).toEqual(['adam.json', 'eva.json']);
});
