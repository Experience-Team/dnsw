// Things built on 26 Nov 2026 that had no test (docs/handovers/handover-26-nov.md): Version 2's desktop Home (the 12-column grid,
// the hero picture and its h1, the one-row hand of cards, the map that answers a pick). Version 1's motion tests went when
// Phase 2 was archived (4 Dec 2026).
import { test, expect, settled, phone, SIZES } from './helpers.js';

const V2 = '/wireframes/prototype-pick-your-team-v2-frame.html';
const v2url = (extra = '') => `${V2}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;
const WIDE = { width: 1440, height: 900 };
const rect = (page, sel) => page.locator(sel).first().evaluate((e) => { const r = e.getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height, r: r.right, b: r.bottom }; });
const home = (page) => page.locator('.tp-body');
// Brings a Home section's top to the top of the scroller, and waits for the hand to take its places
async function toSection(page, id) {
  await page.evaluate((id) => { const s = document.getElementById(id), b = document.querySelector('.tp-body'); b.scrollTo(0, b.scrollTop + s.getBoundingClientRect().top - b.getBoundingClientRect().top - 60); }, id);
  await settled(page);
}

test.describe('26 Nov: Version 2 on a desktop', () => {
  test('Home sits on 12 columns: the hero is edge to edge, the FAQ and the sign-ups share a row, and the rhythm is 52px with 100px after the hero (Figma\'s scale since the hi-fi catch-up, 15 Dec 2026)', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(v2url());
    await expect(phone(page)).toBeVisible();
    await settled(page);
    const body = await rect(page, '.tp-body');
    const hero = await rect(page, '.tp-home-video');
    expect(hero.x).toBeLessThanOrEqual(1);                                 // edge to edge, as are the bands under it
    expect(Math.abs(hero.r - (body.x + (await home(page).evaluate((e) => e.clientWidth))))).toBeLessThanOrEqual(1);
    const reads = await rect(page, '#tp-home-reads'), plan = await rect(page, '#v2-p1-team'), glance = await rect(page, '#tp-home-glance');
    expect(reads.x).toBeGreaterThan(40);                                   // everything else is on the column
    expect(Math.abs(plan.x - reads.x)).toBeLessThanOrEqual(1);
    expect(glance.x).toBeLessThanOrEqual(1);                               // At a glance runs edge to edge on Purple (15 Dec 2026)
    const faq = await rect(page, '#tp-home-faq'), news = await rect(page, '#tp-home-news'), share = await rect(page, '#tp-home-share');
    // The FAQ, then Take your plan with you, then the updates, each a band on the column (1 Dec 2026; Share and the updates used to sit beside the FAQ)
    for (const r of [share, news]) expect(Math.abs(r.x - faq.x)).toBeLessThanOrEqual(1);
    expect(share.y).toBeGreaterThan(faq.b);
    expect(news.y).toBeGreaterThan(share.b);
    // Sections kept in the file but hidden stay hidden on desktop: no second team picker or second Where the matches are above the footer
    expect(await page.evaluate(() => [...document.querySelectorAll('#tp-home > section[hidden]')].filter((s) => getComputedStyle(s).display !== 'none').map((s) => s.id))).toEqual([]);
    // 100px after the hero, 52px between the sections that follow
    const gap = (a, b) => page.evaluate(([a, b]) => document.querySelector(b).getBoundingClientRect().top - document.querySelector(a).getBoundingClientRect().bottom, [a, b]);
    expect(Math.round(await gap('.tp-home-hero', '#tp-home-welcome'))).toBe(0);   // the welcome block (masters/welcome, 15 Dec 2026) sits straight under the hero
    expect(Math.round(await gap('#tp-home-welcome', '#tp-home-reads'))).toBe(52);
    expect(Math.round(await gap('#tp-home-reads', '#v2-p1-team'))).toBe(52);
    expect(Math.round(await gap('#tp-home-kick', '#v2-p1-beyond'))).toBe(52);   // Make more of match day is hidden (30 Nov 2026)
    expect(Math.round(await gap('#v2-p1-team', '#v2-wm'))).toBe(52);
    expect(await page.evaluate(() => { const b = document.querySelector('.tp-body'); return b.scrollWidth <= b.clientWidth; })).toBe(true);
  });

  test('The page has one visible h1, the welcome block’s (30 Nov 2026), and its sections are h2', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(v2url());
    await expect(phone(page)).toBeVisible();
    const h1 = phone(page).getByRole('heading', { level: 1 });
    await expect(h1).toHaveCount(1);
    await expect(h1).toHaveText('Welcome to The Third Half');
    for (const id of ['tp-home-reads-title', 'v2-p1-team-title', 'v2-wm-title', 'tp-home-kick-title', 'v2-p1-beyond-title', 'tp-home-glance-title', 'v2-soc-title', 'tp-home-faq-title']) {
      expect(await page.locator('#' + id).evaluate((e) => e.tagName)).toBe('H2');
    }
  });

  test('Pick a team is a fan of all 24 teams on a desktop and a row that scrolls sideways on a phone (16 Dec 2026, Figma 651:2432)', async ({ page }) => {
    await page.setViewportSize(WIDE);
    await page.goto(v2url());
    await expect(phone(page)).toBeVisible();
    await toSection(page, 'v2-p1-team');
    const shape = () => page.locator('#v2-p1-pick .tf-card').evaluateAll((els) => ({ n: els.length, turned: els.filter((e) => getComputedStyle(e).transform !== 'none').length, scrolls: getComputedStyle(els[0].closest('.tf-fan')).overflowX }));
    expect(await shape()).toEqual({ n: 24, turned: 24, scrolls: 'visible' });
    await page.setViewportSize({ width: 390, height: SIZES[390] });
    await page.reload();
    await expect(phone(page)).toBeVisible();
    await toSection(page, 'v2-p1-team');
    expect(await shape()).toEqual({ n: 24, turned: 0, scrolls: 'auto' });
  });

});
