// Experimental (public/wireframes/experimental/frame.html), the question steps, on a phone and on desktop. Split from experimental.behaviour.spec.js on 2 Dec 2026;
// every test keeps its name. Self-contained: it does not use helpers.js's page set-up, which targets Version 1.
import { settled } from './helpers.js';
import { test, expect, URL, PHONE, toPlan, toPlanWith } from './experimental-helpers.js';

test.describe('Phase 2: question steps on a phone', () => {
  test.use({ viewport: PHONE });

  test('each question is full screen: no header, tab bar or Grid / Fan row, Back top left, teams as a grid', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const phone = page.locator('#tp-phone');
    await expect(phone).toHaveClass(/fc-full/);
    for (const sel of ['.tp-top', '.tp-cap-wrap', '#tp-util']) await expect(phone.locator(sel).first()).toBeHidden();
    await expect(page.locator('#tp-fan2-wrap')).toHaveClass(/is-grid/);
    const back = page.locator('.tp-fc-backbtn:visible');
    await expect(back).toHaveCount(1);
    await expect(back).toHaveAttribute('aria-label', 'Back to Home');
    const box = await back.boundingBox();
    expect(box.x).toBeLessThan(24);
    expect(box.y).toBeLessThan(32);
    // The page cannot be dragged sideways
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  });

  test('Back on step 1 goes to Home, and Home still shows the fan or the grid it had', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-fc-backbtn[data-fc-home]').click();
    await expect(page.locator('#tp-phone')).toHaveClass(/is-home/);
    await expect(page.locator('.tp-cap-wrap').first()).toBeVisible();
  });

  test('Back from steps 2 and 3 goes to the step before and keeps the pick', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await page.locator('.tp-fc-top .tp-fc-backbtn[data-fc-go="-1"]').click();
    expect(await page.evaluate(() => window.tpFlowC.step())).toBe('teams');
    await expect(page.locator('.tp-card2[aria-pressed="true"]')).toHaveCount(1);
  });
});

test.describe('Phase 2: the question steps (30 Nov 2026)', () => {
  test.use({ viewport: PHONE });

  test('no Skip on any step, no plan bar during the questions, and the step top stays pinned while it scrolls', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const bar = page.locator('#tp-fc-bar');
    await expect(bar).toBeVisible();
    await expect(bar.locator('.tp-fc-count')).toContainText('Step 1 of 4');
    await expect(page.locator('[data-fc-skip]')).toHaveCount(0);
    await expect(page.locator('.tp-fc-why')).toHaveText('No team picked? You can pick from every NSW match after your dates.');
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-on/);
    await expect(page.locator('[data-fc-skip]')).toHaveCount(0);
    await page.locator('.cn-body').first().evaluate((e) => e.scrollBy(0, 400));
    await expect(bar).toHaveClass(/is-stuck/);
    expect(Math.round((await bar.boundingBox()).y)).toBe(0);
    // Back in the pinned bar works (step 2 back to step 1)
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await bar.locator('.tp-fc-backbtn[data-fc-go="-1"]').click();
    expect(await page.evaluate(() => window.tpFlowC.step())).toBe('teams');
  });

  test('the team grid lays itself out again when its width arrives', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    // the first row of the grid: Playing in NSW comes first (11 Dec 2026, gestalt review)
    const lefts = () => page.evaluate(() => ['Australia', 'England', 'Fiji', 'France'].map((n) => Math.round(document.querySelector('#tp-fan2 .tp-card2[data-name="' + n + '"]').getBoundingClientRect().left)));
    await settled(page);   // the cards deal in
    const before = await lefts();
    await page.evaluate(() => { document.querySelectorAll('#tp-fan2 .tp-card2').forEach((c) => { c.style.left = '0px'; }); document.getElementById('tp-fan2-wrap').style.marginRight = '-12px'; });
    await expect.poll(lefts).not.toEqual([0, 0, 0, 0]);
    expect(new Set(await lefts()).size).toBe(4);
    expect((await lefts())[0]).toBe(before[0]);
  });
});

// Catch-up, 24 Dec 2026, for PR 943 (19 Dec 2026): the first visit to the planner explains it above step 1; later visits and
// the steps after it go straight to the question
test.describe('Phase 2: the planner\'s introduction', () => {
  test.use({ viewport: PHONE });

  test('the first visit says what the four questions give, once; the question is then the heading below it', async ({ page }) => {
    await page.goto(URL);
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    const intro = page.locator('#tp-fc-intro');
    await expect(intro).toHaveText('Answer four questions to geta day-by-day plan for your trip.');
    await expect(page.locator('h2#tp-fc-h:visible')).toHaveText(/Which teams are you following\?/);
    await page.locator('button:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await expect(intro).toHaveCount(0);
    await page.locator('.tp-fc-top .tp-fc-backbtn[data-fc-go="-1"]').click();
    await settled(page);   // the steps push sideways, both showing until they settle
    await expect(page.locator('h3#tp-fc-h:visible')).toHaveText(/Which teams are you following\?/);
    await expect(intro).toHaveCount(0);
    // Seen once is kept: loaded again (without reset, which starts afresh) it goes straight to the question
    await page.goto(URL.replace('&reset', ''));
    await page.locator('.tp-cap-i[data-view="plan"]:visible').click();
    await expect(page.locator('#tp-fc-h:visible')).toHaveCount(1);
    await expect(intro).toHaveCount(0);
  });
});

test.describe('Phase 2: the questions on desktop (30 Nov 2026)', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test('no rail during the questions; the answer column shares the page’s centre; the rail is back once the plan opens', async ({ page }) => {
    await page.goto('/wireframes/experimental/frame.html?phone&flow=c&reset');
    await page.getByText('Plan your 3rd half', { exact: true }).first().click();
    await page.locator('.tp-card2:visible', { hasText: /Wales/ }).first().click();
    await page.getByRole('button', { name: /Next: your dates/ }).click();
    await expect(page.locator('#tp-tl')).not.toHaveClass(/is-on/);
    await settled(page);   // the push between steps
    const c = (sel) => page.locator(sel + ':visible').first().evaluate((e) => { const r = e.getBoundingClientRect(); return Math.round(r.left + r.width / 2); });
    const pair = await page.evaluate(() => { const a = document.querySelector('#tp-pick > .tp-fc').getBoundingClientRect(), b = document.querySelector('#tp-ask').getBoundingClientRect(); return Math.round((a.left + b.right) / 2); });
    // The page's centre (the bar runs the window's width since 15 Dec 2026, so it no longer marks the centre)
    const tabs = await page.locator('#tp-phone > .cn-body').evaluate((e) => Math.round(e.getBoundingClientRect().left + e.clientWidth / 2)), foot = await c('.tp-fc-foot .tp-fc-nav');
    expect(Math.abs(pair - tabs)).toBeLessThanOrEqual(2);
    expect(Math.abs(foot - tabs)).toBeLessThanOrEqual(2);
    await page.locator('button.tp-cal-d[aria-label^="Wed 13 Oct"]:visible').click();
    await page.locator('button.tp-cal-d[aria-label^="Wed 20 Oct"]:visible').click();
    await page.getByRole('button', { name: /^Next/ }).last().click();
    await page.getByRole('button', { name: /Next: your stay/ }).click();   // Your matches (9 Dec 2026), as they start
    await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
    await page.getByRole('button', { name: /See your plan/ }).click();
    await expect(page.locator('#tp-tl')).toHaveClass(/is-on/);
  });
});

// 24 Dec 2026, asked for: broken annotations went unnoticed, as no test turned them on. Every Phase 2 test now fails on a
// script error (see test in experimental-helpers.js); this one shows the annotations on each tab, on the phone and on desktop
test.describe('Phase 2: the annotations', () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  // The reviewer view: the panel with the Annotations switch beside the phone, or beside the desktop page (?review=desktop).
  // Each tab from a fresh load, as on a phone 3rd half opens its questions full screen and Play its game, over the tabs;
  // the switch stays on across loads
  for (const view of ['phone', 'desktop']) {
    test(`switched on, they list notes on every tab and badges on the ${view} page, with no script errors`, async ({ page }) => {
      const shown = view === 'desktop' ? page.frameLocator('#pv-desk') : page;   // on desktop the page on show is framed in the viewer
      for (const tab of ['event', 'plan', 'kick']) {
        await page.goto(`/wireframes/experimental/frame.html?reset${view === 'desktop' ? '&review=desktop' : ''}`);
        const toggle = page.locator('#cn-notes-toggle');
        if (await toggle.getAttribute('aria-checked') !== 'true') await toggle.click();
        await expect(toggle).toHaveAttribute('aria-checked', 'true');
        await shown.locator(`.tp-cap-i[data-view="${tab}"]:visible`).first().click();
        await settled(page);
        await expect(page.locator('#cn-notes')).toBeVisible();
        expect(await page.locator('#cn-notes-list > li').count(), `notes on ${tab}`).toBeGreaterThan(0);
        expect(await shown.locator('#tp-phone .cn-badge').count(), `badges on ${tab}`).toBeGreaterThan(0);
      }
    });
  }
});
