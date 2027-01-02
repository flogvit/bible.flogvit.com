// Server-rendrede sider. Hvert domene bor i sin egen fil under pages/ —
// URL-ene er identiske med react-router-rutene i gamle App.tsx.
// VIKTIG rekkefølge: reading (/:book/:chapter) monteres SIST så den ikke
// sluker statiske stier; 404 håndteres i misc via app.notFound i app.ts.

import { Hono } from 'hono';
import type { AppEnv } from '../lib/session.ts';
import home from './pages/home.tsx';
import search from './pages/search.tsx';
import persons from './pages/persons.tsx';
import themes from './pages/themes.tsx';
import confessions from './pages/confessions.tsx';
import words from './pages/words.tsx';
import churchYear from './pages/church-year.tsx';
import overview from './pages/overview.tsx';
import collections from './pages/collections.tsx';
import catalog from './pages/catalog.tsx';
import mine from './pages/mine.tsx';
import ownPlans from './pages/own-plans.tsx';
import user from './pages/user.tsx';
import settings from './pages/settings.tsx';
import contrib from './pages/contrib.tsx';
import misc from './pages/misc.tsx';
import mcp from './pages/mcp.tsx';
import changes from './pages/changes.tsx';
import shared from './pages/shared.tsx';
import figures from './pages/figures.tsx';
import atlasPage from './pages/atlas.tsx';
import subscription from './pages/subscription.tsx';
import bookRoad from './pages/book-road.tsx';
import holyWeek from './pages/holy-week.tsx';
import inside from './pages/inside.tsx';
import jerusalem from './pages/jerusalem.tsx';
import howAreYou from './pages/how-are-you.tsx';
import reading from './pages/reading.tsx';

const pages = new Hono<AppEnv>();

pages.route('/', home);
pages.route('/', search);
pages.route('/', persons);
pages.route('/', themes);
pages.route('/', words);
pages.route('/', confessions);
pages.route('/', churchYear);
pages.route('/', overview);
// FØR user: /manuskripter/:slug i user.tsx ville ellers slukt
// /manuskripter/katalog. test/publications.test.ts pinner rekkefølgen.
pages.route('/', catalog);
pages.route('/', collections);
pages.route('/', mine);
pages.route('/', ownPlans); // /leseplan/ny before /leseplan/:planId in user.tsx
pages.route('/', user);
pages.route('/', settings);
pages.route('/', contrib);
pages.route('/', changes);
pages.route('/', shared);
pages.route('/', mcp);
pages.route('/', misc);
pages.route('/', figures);
pages.route('/', atlasPage);
pages.route('/', subscription);
pages.route('/', howAreYou);
pages.route('/', holyWeek);
pages.route('/', bookRoad);
pages.route('/', inside);
pages.route('/', jerusalem);
pages.route('/', reading);

export default pages;
