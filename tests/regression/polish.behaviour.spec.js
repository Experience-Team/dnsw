// Things changed on 25 Nov 2026 that had no test (docs/handovers/handover-25-nov.md): the one-line toast, the Where to watch
// ticket lines, the saved-on-this-device line that was removed, Home's pictures, the hidden focus rings and the end of
// Version 2's page. Version 1's tests went when Phase 2 was archived (4 Dec 2026); Version 2 (Phase 1) is its own page.
import { test, expect, phone, SIZES } from './helpers.js';

const V2 = '/wireframes/prototype-pick-your-team-v2-frame.html';
const v2url = (extra = '') => `${V2}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;

test.describe('25 Nov changes', () => {
  test('Save & share no longer says Saved on this device only', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.goto(v2url());
    await page.evaluate(() => {
      const a = window.TP_ARTICLES[0];
      localStorage.setItem('tp-pick-v1', JSON.stringify({ picked: [], added: [{ id: 'v2art:' + a.slug, kind: 'v2art', title: a.title, day: '', unplaced: true, art: a.slug }] }));
    });
    await page.reload();
    await page.locator('.v2-pb:not(.v2-pb--top)').click();
    await expect(page.locator('#v2-sv')).toBeVisible();
    await expect(page.locator('#v2-sv')).not.toContainText('Saved on this device only');
    await page.locator('#v2-sv-share').click();
    await expect(page.locator('#v2-sv')).toContainText('Copy plan');
    await expect(page.locator('#v2-sv')).not.toContainText('Saved on this device only');
  });

  for (const [name, go] of [['Version 2', async (page) => { await page.setViewportSize({ width: 390, height: SIZES[390] }); await page.goto(v2url('reset')); await expect(phone(page)).toBeVisible(); }]]) {
    test(`${name} Home: At a glance and the article cards each show a different picture`, async ({ page }) => {
      await go(page);
      await expect.poll(() => page.locator('#tp-home-reads [data-img]').first().evaluate((e) => e.style.backgroundImage)).toContain('url(');
      const pics = await page.evaluate(() => [...document.querySelectorAll('#tp-home-glance [data-img], #tp-home-reads [data-img]')]
        .map((e) => [e.getAttribute('data-img'), (/images\/([^"]+)"/.exec(e.style.backgroundImage) || [])[1]]));
      expect(pics.length).toBeGreaterThanOrEqual(8);
      const byFile = {};
      for (const [n, f] of pics) { expect(f, `${n} has a picture`).toBeTruthy(); (byFile[f] = byFile[f] || new Set()).add(n); }
      const shared = Object.entries(byFile).filter(([, s]) => s.size > 1).map(([f, s]) => `${f}: ${[...s].join(', ')}`);
      expect(shared, 'pictures used by more than one card on Home').toEqual([]);
    });
  }

  // Version 1 no longer loads no-focus-ring.css (the sandbox's version, 29 Nov 2026): keyboard focus shows a ring again
  test('Version 2: the page ends on the footer, whose text lines up with the content on a wide screen', async ({ page }) => {
    for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
      await page.setViewportSize(size);
      await page.goto(v2url('reset'));
      await expect(phone(page)).toBeVisible();
      const m = await page.evaluate(() => {
        const b = document.querySelector('#tp-phone .tp-body'); b.scrollTo(0, b.scrollHeight);
        const f = document.querySelector('.tp-home-foot').getBoundingClientRect(), br = b.getBoundingClientRect();
        return { gap: Math.round(br.bottom - f.bottom), text: Math.round(document.querySelector('.tp-home-foot p').getBoundingClientRect().left), content: Math.round(document.querySelector('#tp-home-reads').getBoundingClientRect().left) }; // a full-width section: on a wide screen Going with friends sits beside the FAQ (26 Nov 2026)
      });
      expect(m.gap, `no page colour under the footer at ${size.width}`).toBeLessThanOrEqual(0);
      expect(m.text).toBe(m.content);
    }
  });
});

// Every focus state hidden for the videos (4 Dec 2026, asked for) in Phase 1 and Experimental, each with its own no-focus-ring.css:
// tabbing through the page shows no outline and no ring drawn as a shadow. Phase 2 is frozen and keeps its rings (test above)
for (const [name, url] of [['Phase 1', '/wireframes/prototype-pick-your-team-v2-frame.html?phone&reset'], ['Experimental', '/wireframes/experimental/frame.html?phone&reset']]) {
  test(`${name}: tabbing shows no focus state`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url);
    await expect(page.locator('link[href*="no-focus-ring"]')).toHaveCount(1);
    const rings = [];
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => {
        const a = document.activeElement; if (!a || a === document.body) return null;
        const c = getComputedStyle(a), b = getComputedStyle(a, '::before');
        const ring = (c.outlineStyle !== 'none' && parseFloat(c.outlineWidth) > 0) || /0px 0px 0px [1-9]/.test(c.boxShadow) || /0px 0px 0px [1-9]/.test(b.boxShadow);
        return ring ? a.className || a.tagName : null;
      });
      if (r) rings.push(r);
    }
    expect(rings).toEqual([]);
    expect(await page.evaluate(() => getComputedStyle(document.querySelector('button')).webkitTapHighlightColor)).toBe('rgba(0, 0, 0, 0)');
  });
}
