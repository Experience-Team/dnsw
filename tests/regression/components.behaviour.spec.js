// Shared components (1 Dec 2026): each has one master in public/wireframes/masters/, which no page loads, and every prototype that
// uses it has its own copy made by scripts/component.mjs. This fails when a copy differs from its master (the master changed and
// a prototype was not copied again, or a copy was changed by hand) or a page loads a master. npm run component:check says which.
import { test, expect } from '@playwright/test';
import { check } from '../../scripts/component.mjs';

test('every copy of a shared component matches its master, and no page loads a master', () => {
  const r = check();
  const bad = r.rows.filter((x) => !x.ok).map((x) => `${x.name} in ${x.key}: ${x.file}: ${x.state}`).concat(r.loads.map((f) => `${f} loads a master`));
  expect(bad).toEqual([]);
  expect(r.rows.length).toBeGreaterThan(0);
});

// Each prototype's Where the matches are is its own copy, drawn into its own placeholder
for (const [name, page, id] of [['Phase 1', 'prototype-pick-your-team-v2-frame.html', 'v2-wm'], ['Phase 2', 'prototype-pick-your-team-v1-frame.html', 'v1-wm'], ['Experimental', 'experimental/frame.html', 'ex-wm']]) {
  test(`${name}: Where the matches are is drawn from the prototype's own copy`, async ({ page: p }) => {
    await p.setViewportSize({ width: 390, height: 844 });
    const loaded = [];
    p.on('request', (r) => loaded.push(new URL(r.url()).pathname));
    await p.goto(`/wireframes/${page}?phone&theme=hifi&reset`);
    await expect(p.locator(`#${id} #${id}-list > li`).first()).toBeAttached();
    await expect(p.locator(`#${id}-title`)).toHaveText('Where the matches are');
    expect(loaded.filter((u) => u.includes('/masters/'))).toEqual([]);
    expect(loaded.some((u) => /where-the-matches\.js$/.test(u))).toBe(true);
  });
}
