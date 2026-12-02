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

// Each prototype loads only its own folder and the shared assets/ library (2 Dec 2026). A file another page also loads (shared.css,
// a concepts-*.js, flags/) is copied into the prototype's folder instead, so a change made for one page can't move another.
// assets/ stays one shared library that files are only ever added to.
for (const [name, page, own] of [['Phase 1', 'prototype-pick-your-team-v2-frame.html', 'v2/'], ['Phase 2', 'prototype-pick-your-team-v1-frame.html', 'v1/'], ['Experimental', 'experimental/frame.html', 'experimental/']]) {
  for (const [size, flag] of [[{ width: 390, height: 844 }, 'phone&'], [{ width: 1440, height: 900 }, '']]) {
    test(`${name} at ${size.width}: loads only its own files and assets/`, async ({ page: p }) => {
      await p.setViewportSize(size);
      const loaded = new Set(), failed = [];
      p.on('request', (r) => { const u = new URL(r.url()); if (u.pathname.startsWith('/wireframes/')) loaded.add(u.pathname.slice('/wireframes/'.length)); });
      p.on('response', (r) => { if (r.status() >= 400) failed.push(new URL(r.url()).pathname); });
      await p.goto(`/wireframes/${page}?${flag}reset`);
      // the whole page, so pictures further down load too
      await p.evaluate(async () => { const b = document.querySelector('.cn-body') || document.scrollingElement; for (let y = 0; y < b.scrollHeight; y += 600) { b.scrollTop = y; await new Promise((r) => setTimeout(r, 40)); } });
      // Until nothing new has been asked for over a second (not networkidle: on CI, Phase 2 at desktop width never went quiet)
      let last = -1, still = 0;
      await expect.poll(() => { if (loaded.size === last) still++; else { still = 0; last = loaded.size; } return still >= 4; }, { intervals: [250], timeout: 20000 }).toBe(true);
      const outside = [...loaded].filter((u) => u !== page && !u.startsWith(own) && !u.startsWith('assets/'));
      expect(outside, `${name} loads files from outside ${own}`).toEqual([]);
      expect(failed).toEqual([]);
    });
  }
}
