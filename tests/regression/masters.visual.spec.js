// The test bed (public/wireframes/masters/bed.html): each shared component drawn on its own, compared pixel for pixel with
// its baseline (13 Dec 2026, the before picture for the move to the high fidelity design). A change to a master shows here
// before it is copied into Phase 1 and Phase 2. On a phone (390 x 844), the screen as it opens. Named bed-<component>.png.
// Drop goal is left out: its bed is the game itself, always moving. The Play section's how to play (the game playing
// itself) is covered, for the same reason.
import { test, expect, settle } from './helpers.js';
import { settled } from './helpers.js';

const BED = ['where-the-matches', 'play-section', 'header', 'go-beyond', 'faqs', 'social', 'nsw-basemap', 'sheet-frame',
  'section-links', 'plan-day'];

test.describe('Test bed · phone', () => {
  test.use({ viewport: { width: 390, height: 844 } });
  for (const c of BED) {
    test(c, async ({ page }) => {
      await page.goto(`/wireframes/masters/bed.html?phone&c=${c}`);
      await expect(page.locator('#tp-phone *').first()).toBeAttached();
      await settled(page);
      await settle(page);
      await expect(page).toHaveScreenshot(`bed-${c}.png`, { mask: [page.locator('iframe[title^="Drop goal playing itself"]')] });
    });
  }
});
