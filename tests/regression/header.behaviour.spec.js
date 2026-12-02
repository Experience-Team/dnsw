// The site header (2 Dec 2026), the shared component (masters/header, from Phase 1's): the host city lockup far left, The Third
// Half logo far right, on a phone and on desktop, in every prototype that has a copy. The prototypes come from
// masters/prototypes.json, so a prototype that gains the component gains these tests.
import { test, expect, settled } from './helpers.js';
import { readFileSync } from 'node:fs';

const CFG = JSON.parse(readFileSync(new URL('../../public/wireframes/masters/prototypes.json', import.meta.url), 'utf8'));
const VERSIONS = Object.keys(CFG.components.header.in).map((k) => ({ name: CFG.prototypes[k].name, page: '/wireframes/' + CFG.prototypes[k].page, id: CFG.prototypes[k].prefix + 'top' }));

for (const V of VERSIONS) {
  for (const [name, size] of [['a phone', { width: 390, height: 844 }], ['desktop', { width: 1440, height: 900 }]]) {
    test(`${V.name}: on ${name} the header has the lockup far left and the logo far right, on the same gutter`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(`${V.page}?phone&reset`);
      const top = page.locator(`#tp-phone #${V.id}`);
      await expect(top.locator('.tp-lockup')).toBeVisible();
      await expect(top.locator('.tp-logo img')).toBeVisible();
      await settled(page);
      const t = await top.boundingBox(), lockup = await top.locator('.tp-lockup').boundingBox(), logo = await top.locator('.tp-logo').boundingBox();
      expect(lockup.x + lockup.width).toBeLessThanOrEqual(logo.x + 1);
      // the logo's letters end about as far from the right edge as the lockup starts from the left: the page's own gutter
      expect(Math.abs((t.x + t.width - (logo.x + logo.width)) - (lockup.x - t.x))).toBeLessThanOrEqual(14);
      await expect(top.locator('.tp-lockup')).toHaveAttribute('aria-label', 'Host city lockup, reserved space');
      await expect(top.locator('.tp-logo')).toHaveAttribute('aria-label', 'The Third Half');
    });
  }
}
