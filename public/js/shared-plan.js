// A reading plan somebody has shared (#570): whoever reads it can follow it, with a copy of
// their own. No account and no subscription is needed for that (plus.js lets a copy through).

import { localeHref } from './locale.js';
import { copyPlan, ownPlans } from './own-plans.js';
import { startPlan } from './reading-plan.js';

const root = document.querySelector('[data-shared-plan]');
const { from } = root.dataset;
const start = root.querySelector('[data-plan-start]');
const mine = root.querySelector('[data-plan-mine]');

const paint = () => {
  const copy = ownPlans().find((p) => p.from === from);
  start.hidden = Boolean(copy);
  mine.hidden = !copy;
  if (copy) mine.querySelector('a').href = localeHref(`/leseplan/egen/${copy.id}`);
};

start.querySelector('button').addEventListener('click', () => {
  const copy = copyPlan(JSON.parse(root.dataset.sharedPlan), from);
  startPlan(copy.id);
  location.href = localeHref(`/leseplan/egen/${copy.id}`);
});
paint();
document.addEventListener('bibel:sync-rebuilt', paint);
