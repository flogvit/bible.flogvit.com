// Veien tilbake fra /bidra til teksten leseren kom fra (#57).
//
// Siden vet allerede hvilket kapittel den ble åpnet fra — ?vers/?kap/?bok
// brukes til å forhåndsfylle referansefeltet. Vakta her holder på at det
// SAMME opphavet også blir en lenke i båndet, og at en parameter som
// kommer utenfra ikke får bli en død lenke (#46-regelen).
//
// Ingen DB, ingen sesjon: skallet — og dermed båndet — er det samme for
// den som ikke er logget inn, og det er nettopp hun som lettest står fast.

import { describe, expect, setDefaultTimeout, test } from 'bun:test';
import { DB_TEST_TIMEOUT_MS } from './db-timeout.ts';
import { createApp } from '../src/app.ts';
import { L } from './paths.ts';
import { href } from '../src/lib/i18n.ts';

setDefaultTimeout(DB_TEST_TIMEOUT_MS);

const app = createApp();

/** The way back in the band, or null. */
async function back(path: string): Promise<{ label: string; href: string } | null> {
  const res = await app.request(path);
  expect(res.status).toBe(200);
  const link = (await res.text()).match(/<a class="band-back" href="([^"]+)">([\s\S]*?)<\/a>/);
  return link && { href: link[1]!, label: link[2]!.replace(/<[^>]*>/g, '').trim() };
}

describe('/bidra — båndet bærer opphavet', () => {
  test('uten parameter: ingen vei tilbake å vise', async () => {
    expect(await back(L('/bidra'))).toBeNull();
  });

  test('?kap gir et ledd tilbake til kapittelet', async () => {
    const to = await back(L('/bidra?kap=1mos-1'));
    expect(to!.href).toBe(L('/1mos/1'));
    expect(to!.label).toBe('Gen 1');
  });

  test('?vers lander på verset, ikke bare på kapittelet', async () => {
    const to = await back(L('/bidra?vers=1mos-1-3'));
    expect(to!.href).toBe(`${L('/1mos/1')}#v3`);
    expect(to!.label).toBe('Gen 1:3');
  });

  test('?bok gir et ledd tilbake til boka', async () => {
    const to = await back(L('/bidra?bok=matt'));
    expect(to!.href).toBe(L('/matt/1'));
    expect(to!.label).toBe('Matthew');
  });

  test('leddet er prefikset med locale-en leseren står i', async () => {
    const to = await back(href('nb', '/bidra?kap=1mos-1'));
    expect(to!.href).toBe('/nb/1mos/1');
    expect(to!.label).toBe('1Mos 1');
  });

  // #46: en adresse utenfra får ikke peke på et kapittel som ikke finnes.
  test('kapittel utenfor bokas antall gir ingen lenke', async () => {
    expect(await back(L('/bidra?kap=1mos-51'))).toBeNull();
    expect(await back(L('/bidra?vers=1mos-51-1'))).toBeNull();
  });

  test('ukjent bok, søppel og tomme verdier gir ingen lenke', async () => {
    for (const q of ['kap=tullebok-1', 'kap=1mos-0', 'kap=1mos-x', 'kap=1mos', 'kap=', 'bok=tullebok']) {
      expect(await back(L(`/bidra?${q}`))).toBeNull();
    }
  });

  // Kapittelet finnes, bare ankeret gjør ikke — da er kapittelet fortsatt en
  // sann vei tilbake, og etiketten skal ikke navngi et vers som ikke finnes.
  test('vers forbi kapittelslutten faller tilbake til kapittelet', async () => {
    const to = await back(L('/bidra?vers=1mos-1-32')); // 1 Mos 1 har 31 vers
    expect(to!.href).toBe(L('/1mos/1'));
    expect(to!.label).toBe('Gen 1');
    expect((await back(L('/bidra?vers=1mos-1-31')))!.href).toBe(`${L('/1mos/1')}#v31`);
  });

  test('parameteren rendres aldri rått inn i markupen', async () => {
    const res = await app.request(L('/bidra?kap=%22%3E%3Cscript%3Ealert(1)%3C%2Fscript%3E-1'));
    expect(await res.text()).not.toContain('<script>alert(1)</script>');
  });
});
