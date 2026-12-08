/**
 * Måleprogrammet bak kvn-cache.test.ts (#102). Eget program, ikke en testfil:
 * andre testfiler stubber `src/lib/bible` prosess-globalt med `mock.module`, og
 * en stub her ville enten bli overstyrt av dem eller felle dem. Skriver ett
 * JSON-objekt til stdout.
 */
import express from 'express';
import type { AddressInfo } from 'node:net';
import { resolveMappingId } from '@free-bible/kvn';
import * as vm from './verse-mapper';
import { mappingsRouter } from '../routes/mappings';

function counting<T>(fn: () => T): { result: T; parse: number; stringify: number } {
  const parse = JSON.parse;
  const stringify = JSON.stringify;
  let p = 0;
  let s = 0;
  JSON.parse = ((...a: Parameters<typeof parse>) => (p++, parse(...a))) as typeof parse;
  JSON.stringify = ((...a: Parameters<typeof stringify>) => (s++, stringify(...a))) as typeof stringify;
  try {
    return { result: fn(), parse: p, stringify: s };
  } finally {
    JSON.parse = parse;
    JSON.stringify = stringify;
  }
}

const ALIAS = 'dnb2024';
const out: Record<string, unknown> = {};

out.firstParses = counting(() => vm.getAvailableMappings()).parse;
out.repeatParses = counting(() => {
  vm.getAvailableMappings();
  vm.getAvailableMappings();
  for (const m of vm.getAvailableMappings()) vm.getKvnMappingRaw(m.id);
  vm.getKvnMappingData('dnb2024_nb');
  vm.getKvnMappingData('dnb2024_nb');
}).parse;
out.aliasResolves = resolveMappingId('dnb2024');
out.aliasSameFile = vm.getKvnMappingRaw('dnb2024') === vm.getKvnMappingRaw('dnb2024_nb');
out.mapperParses = counting(() => {
  vm.getMapper(vm.OSNB_MAPPING_ID);
  vm.getMapper(ALIAS);
}).parse;
out.unknownData = vm.getKvnMappingData('finnes-ikke');
try {
  vm.getKvnMappingRaw('finnes-ikke');
  out.unknownRawThrows = false;
} catch {
  out.unknownRawThrows = true;
}
out.osnbStillLoads = vm.getKvnMappingRaw(vm.OSNB_MAPPING_ID).map.length > 0;

const app = express();
app.use('/api/mappings', mappingsRouter);
const server = app.listen(0);
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}/api/mappings`;

async function twice(path: string) {
  const a = await fetch(base + path);
  const bodyA = await a.text();
  // fetch/text rører ikke JSON.parse/stringify; det gjør bare serveren.
  const parse = JSON.parse;
  const stringify = JSON.stringify;
  let p = 0;
  let s = 0;
  JSON.parse = ((...x: Parameters<typeof parse>) => (p++, parse(...x))) as typeof parse;
  JSON.stringify = ((...x: Parameters<typeof stringify>) => (s++, stringify(...x))) as typeof stringify;
  let b: Response;
  let bodyB: string;
  try {
    b = await fetch(base + path);
    bodyB = await b.text();
  } finally {
    JSON.parse = parse;
    JSON.stringify = stringify;
  }
  return {
    status: a.status,
    same: bodyA === bodyB,
    parse: p,
    stringify: s,
    contentType: a.headers.get('content-type'),
    cacheControl: a.headers.get('cache-control'),
    body: bodyA,
  };
}

const all = await twice('/kvn/all');
const expectedAll: Record<string, unknown> = {};
for (const m of vm.getAvailableMappings()) expectedAll[m.id] = vm.getKvnMappingRaw(m.id);
out.all = { ...all, body: undefined, equalsOldExpression: all.body === JSON.stringify(expectedAll) };

const list = await twice('/kvn');
out.list = {
  ...list,
  body: undefined,
  equalsOldExpression: list.body === JSON.stringify({ mappings: vm.getAvailableMappings() }),
};

const one = await twice('/kvn/dnb2024');
out.one = {
  ...one,
  body: undefined,
  equalsOldExpression: one.body === JSON.stringify(vm.getKvnMappingData('dnb2024')),
};

out.unknownStatus = (await fetch(`${base}/kvn/finnes-ikke`)).status;

server.close();
console.log(JSON.stringify(out));
process.exit(0);
