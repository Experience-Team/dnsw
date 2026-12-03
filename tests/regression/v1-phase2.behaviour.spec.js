// Version 1, Phase 2 (29 Nov 2026), the same page as Version 2's Phase 1 with the planner kept (v1/v1-phase.js): one scrolling page that rewrites itself around the team picked. Order, personalising in place,
// Pick a team, a team with no NSW match, the map and match list, Drop goal's result link, and Share (v1/v1-phase.js).
import { test, expect } from './helpers.js';

const V2 = '/wireframes/prototype-pick-your-team-v1-frame.html';
const url = (extra = '') => `${V2}?${['phone', 'theme=hifi', extra].filter(Boolean).join('&')}`;
const PHONE = { width: 390, height: 844 };

async function home(page, extra = 'reset', size = PHONE) {
  await page.setViewportSize(size);
  await page.goto(url(extra));
  await expect(page.locator('#v1-p-team')).toBeAttached();
  await expect(page.locator('#v1-wm-list > li').first()).toBeAttached();
}
const pick = (page, team) => page.locator(`#v1-p-pick [data-v1-team="${team}"]`);
const rows = (page) => page.locator('#v1-wm-list > li.v1-wm-m');
const bodyTop = (page) => page.evaluate(() => document.querySelector('.tp-body').scrollTop);
// The sections that actually render on Home, in order, and the order agreed for Phase 2 (1 Dec 2026)
const SHOWN = () => [...document.querySelectorAll('#tp-home > *')].filter((el) => el.checkVisibility() && el.getBoundingClientRect().height > 0).map((el) => el.id || (el.matches('.tp-home-hero') ? 'hero' : el.tagName === 'FOOTER' ? 'footer' : el.className));
const ORDER = ['hero', 'tp-home-welcome', 'tp-home-reads', 'v1-p-team', 'v1-wm', 'tp-home-kick', 'v1-p-venues', 'v1-p-beyond', 'tp-home-faq', 'tp-home-glance', 'tp-soc', 'tp-home-share', 'tp-home-news', 'footer'];

test.describe('Version 1, Phase 2: one page that rewrites itself around the team', () => {
  test('the sections run in order, and the retired ones are gone from the page', async ({ page }) => {
    await home(page);
    // What renders, not what lacks the hidden attribute: a layout rule can show a hidden section (1 Dec 2026)
    expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    // Removed on 1 Dec 2026, not hidden: the first planner sections, All matches and the old Play section
    await expect(page.locator('#tp-home-plan, #tp-home-where, #tp-all, #tp-kick')).toHaveCount(0);
    // The hero carries the slogan and the dates
    await expect(page.locator('#tp-home-h1')).toHaveText('Welcome to The Third Half');   // the one visible h1 is the welcome block's (30 Nov 2026)
    await expect(page.locator('.tp-home-hero .tp-event')).toContainText('1 Oct');
    await expect(page.locator('#v1-p-nsw')).toHaveCount(0);   // the hero's match count line, removed 2 Dec 2026
  });

  test('with no team every section still works and shows everything', async ({ page }) => {
    await home(page);
    await expect(page.locator('#v1-p-pick [data-v1-team]')).toHaveCount(24);
    await expect(page.locator('#v1-p-pick .v1-p-t-nsw')).toHaveCount(15);   // the teams that play in NSW are marked
    await expect(page.locator('#v1-p-quiet')).toHaveText('No team? Everything below works without one.');
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v1-p-venues-list > li')).toHaveCount(3);
    await expect(page.locator('#v1-p-regions > li')).toHaveCount(7);
    await expect(page.locator('#v1-wm-map .v1-wm-pin:not(.is-off)')).toHaveCount(3);
    await expect(page.locator('#v1-wm-filters [data-v1-wm-filter]')).toHaveText(['All (17)', 'Sydney', 'Newcastle', 'Later rounds']);
    // Each row: date, teams, venue and city, kick-off in Sydney time; the later rounds read teams to be decided
    await expect(rows(page).first()).toContainText('Sun 3 Oct');
    await expect(rows(page).first()).toContainText('Japan v Samoa');
    await expect(rows(page).first()).toContainText('Newcastle Stadium, Newcastle');
    await expect(rows(page).first()).toContainText('12:15pm Sydney time');
    await expect(rows(page).nth(9)).toContainText('Teams to be decided');
    // A quiet link to the official site per match, in a new tab
    const tix = rows(page).first().locator('a.v1-wm-m-tix');
    await expect(tix).toHaveText(/Tickets on the official site/);
    await expect(tix).toHaveAttribute('target', '_blank');
    expect(await tix.getAttribute('rel')).toContain('noopener');
  });

  test('one tap picks a team: no confirm step, the grid stays, and the page glides down to the team\'s matches', async ({ page }) => {
    await home(page);
    await pick(page, 'France').scrollIntoViewIfNeeded();
    const before = await bodyTop(page);
    await pick(page, 'France').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France');
    // The grid stays with France marked (3 Dec 2026, asked for), and focus stays on it
    await expect(page.locator('#v1-p-pick [data-v1-team]')).toHaveCount(24);
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    await expect(pick(page, 'France')).toBeFocused();
    // The page glides down so Clear teams and the team's matches are in view, under the section nav
    await expect.poll(async () => (await bodyTop(page)) - before).toBeGreaterThan(200);
    await expect.poll(() => page.locator('[data-v1-clear]').evaluate((e) => Math.round(e.getBoundingClientRect().top))).toBeLessThan(160);
    await expect(page.locator('#v1-p-follow')).toBeInViewport();
    await expect(page.locator('#v1-p-pick .v1-p-pms').first()).toContainText('France v Samoa');
    await expect(page.locator('#v1-p-quiet')).toBeHidden();   // the No team? line goes once a team is picked
    // The map and list follow: their match, their chip, their precinct first, and the picker's own state
    await expect(page.locator('#v1-wm-filters [aria-pressed="true"]')).toHaveText('France (1)');
    await expect(rows(page)).toHaveCount(1);
    await expect(page.locator('#v1-wm-map .v1-wm-pin:not(.is-off)')).toHaveCount(1);
    await expect(page.locator('#v1-p-venues-list > li').first()).toContainText('Moore Park');
    await expect(page.locator('#v1-p-venues-list > li').first()).toContainText('France play here');
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['France']);
    // Interstate matches come after their NSW ones, each listed plainly
    const h3 = await page.locator('#v1-p-pick .v1-p-h3').allInnerTexts();
    expect(h3).toEqual(['In NSW', 'Interstate']);
    await expect(page.locator('#v1-p-pick .v1-p-pms').nth(1)).toContainText('Melbourne');
  });

  test('several teams can be followed: a tap adds one, a second tap takes it off, and Clear teams clears them', async ({ page }) => {
    await home(page);
    await pick(page, 'France').click();
    await expect(page.locator('#v1-p-change')).toHaveCount(0);   // retired (3 Dec 2026): the grid stays, so there is no Change
    await expect(page.locator('[data-v1-clear]')).toHaveText('Clear teams');
    await pick(page, 'Japan').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France and Japan');
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['France', 'Japan']);
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#v1-wm-filters [aria-pressed="true"]')).toHaveText(/^Your teams \(\d+\)$/);
    await expect(rows(page)).toHaveCount(await page.evaluate(() => window.tpPicker.teams['France'].nsw + window.tpPicker.teams['Japan'].nsw));
    await pick(page, 'France').click();
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Japan']);
    await pick(page, 'Wales').click();
    await page.locator('[data-v1-clear]').click();
    await expect(page.locator('#v1-p-team-title')).toHaveText('Pick a team');
    await expect(rows(page)).toHaveCount(17);
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual([]);
  });

  test('a team with no NSW match says so, lists its matches with their cities, and points to the fan festivals FAQ', async ({ page }) => {
    await home(page);
    await pick(page, 'Argentina').click();
    await expect(page.locator('#v1-p-pick .v1-p-inter')).toHaveText('Argentina play interstate. Watch with other fans in NSW.');
    const list = page.locator('#v1-p-pick .v1-p-pms li');
    await expect(list).toHaveCount(3);
    await expect(list.first()).toContainText('Brisbane');
    await expect(page.locator('#v1-p-pick [data-v1-p-faq]')).toHaveText('See the fan festivals FAQ');
    // Nothing is blocked: the map and list show every NSW match, and say why
    await expect(rows(page)).toHaveCount(17);
    await expect(page.locator('#v1-wm-count')).toContainText('Argentina have no matches in NSW');
    await expect(page.locator('#v1-wm-map .v1-wm-pin:not(.is-off)')).toHaveCount(3);
    await expect(page.locator('#v1-p-venues-list > li.is-yours')).toHaveCount(0);
    // No invented fan zone venues: the page names none
    await expect(page.locator('#v1-p-pick')).not.toContainText(/fan zone at|fan zone,/i);
  });

  test('a shared link with a team in it, and a returning visitor, land already personalised', async ({ page }) => {
    await home(page);                          // a first visit, then the link as it arrives (a link carries no reset)
    await page.goto(url('team=France'));
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France');
    await expect(page.locator('#v1-p-pick [data-v1-team]')).toHaveCount(24);   // the grid stays, their team marked (3 Dec 2026)
    await expect(pick(page, 'France')).toHaveAttribute('aria-pressed', 'true');
    await expect(rows(page)).toHaveCount(1);
    // The pick is kept: a reload without the link is still France
    await page.goto(url());
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following France');
    // Names are matched without regard to case, and a name that is not a team is ignored
    await home(page);
    await page.goto(url('team=japan'));
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Japan');
    await home(page);
    await page.goto(url('team=Atlantis'));
    await expect(page.locator('#v1-p-team-title')).toHaveText('Pick a team');
  });

  test('picking animates the change, and with reduced motion it switches without animation', async ({ page }) => {
    await home(page);
    await pick(page, 'Italy').scrollIntoViewIfNeeded();
    await pick(page, 'Italy').click();
    expect(await page.evaluate(() => document.getAnimations().length)).toBeGreaterThan(0);
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Italy');
    await expect.poll(() => page.evaluate(() => document.getAnimations().length), { timeout: 5000 }).toBe(0);   // the first change has settled
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.evaluate(() => window.v1P.addTeam('Japan'));
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Italy and Japan');
    expect(await page.evaluate(() => document.getAnimations().filter((a) => a.effect && a.effect.target && /v1-p|v1-wm/.test(a.effect.target.className + a.effect.target.id)).length)).toBe(0);
  });

  test('Drop goal keeps needing a team, and everything else on the page does not', async ({ page }) => {
    await home(page);
    // No team: every part of the page is present and working; only the game asks for one
    await expect(page.locator('#v1-wm')).toBeVisible();
    await expect(page.locator('#v1-p-venues-list > li').first()).toBeAttached();
    await expect(page.locator('#tp-home-faq')).toBeAttached();
    // Picking a team dresses Drop goal's how-to-play picture in their kit, and dropping the team goes back to the host's
    await expect(page.locator('#sb-demo-frame')).toHaveAttribute('src', /team=Australia/);
    await pick(page, 'France').click();
    await expect(page.locator('#sb-demo-frame')).toHaveAttribute('src', /team=France/);
    await page.locator('[data-v1-clear]').click();
    await expect(page.locator('#sb-demo-frame')).toHaveAttribute('src', /team=Australia/);
    await page.locator('#tp-home-kick [data-view="kick"]').first().scrollIntoViewIfNeeded();
    await page.locator('#tp-home-kick [data-view="kick"]').first().click();
    await expect(page.locator('#sb-ob')).toBeVisible();   // the team screen, the agreed exception
  });

  test('Share holds the team, their next NSW match and the last place Drop goal landed on, and its link carries the team', async ({ page }) => {
    await home(page);
    await expect(page.locator('#v1-p-sharecard')).toContainText('Rugby World Cup 2027 in NSW');
    await pick(page, 'France').click();
    const card = page.locator('#v1-p-sharecard');
    await expect(card).toContainText('Following France');
    await expect(card).toContainText('Next NSW match: Sun 17 Oct, France v Samoa, Sydney Football Stadium');
    await expect(card).not.toContainText('Last place');
    await page.evaluate(() => localStorage.setItem('dg-last', JSON.stringify({ id: 'parramatta', name: 'Parramatta' })));
    await page.evaluate(() => window.dispatchEvent(new StorageEvent('storage', { key: 'flow-c:dg-last' })));
    await expect(card).toContainText('Last place Drop goal landed on: Parramatta');
    const link = await page.evaluate(() => window.v1P.shareUrl());
    expect(new URL(link).searchParams.get('team')).toBe('France');
    expect(link).not.toMatch(/reset|view=kick/);
    // The phone's own share sheet, where there is one, gets the link with the team
    await page.addInitScript(() => { window.__shared = null; });
    await page.evaluate(() => { Object.defineProperty(navigator, 'share', { value: (d) => { window.__shared = d; return Promise.resolve(); }, configurable: true }); window.matchMedia = ((m) => (q) => (/pointer: coarse/.test(q) ? { matches: true, addListener() {}, removeListener() {}, addEventListener() {}, removeEventListener() {} } : m(q)))(window.matchMedia.bind(window)); });
    await page.locator('#tp-home-share-btn').scrollIntoViewIfNeeded();
    await page.locator('#tp-home-share-btn').click();
    const shared = await page.evaluate(() => window.__shared);
    expect(new URL(shared.url).searchParams.get('team')).toBe('France');
    expect(shared.text).toContain('France');
  });

  test('Drop goal\'s result card links to the place on sydney.com or visitnsw.com in a new tab, and keeps Add and Kick again', async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto('/wireframes/v1/drop-goal-v2/index.html?theme=hifi&team=Wales');
    await expect(page.locator('#dg-head')).toHaveText(/(tap|click) to drop/i);
    await page.evaluate(() => { const k = () => document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', code: 'Space', bubbles: true })); k(); setTimeout(k, 760); });
    await page.waitForFunction(() => window.__dg2.phase() === 'result', null, { timeout: 5000 });
    const out = page.locator('#dg-r-out');
    await expect(out).toBeVisible();
    await expect(out).toHaveAttribute('target', '_blank');
    expect(await out.getAttribute('rel')).toContain('noopener');
    expect(await out.getAttribute('href')).toMatch(/^https:\/\/www\.(sydney|visitnsw)\.com\//);
    await expect(out).toHaveText(/on (sydney|visitnsw)\.com/);
    await expect(page.locator('#dg-r-save')).toBeVisible();
    await expect(page.locator('#dg-r-again')).toBeVisible();
    // The last place is kept for the page's Share card
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('flow-c:dg-last')).name)).toBeTruthy();
  });

  test('nothing scrolls sideways at 390 wide, with no team and with a team', async ({ page }) => {
    for (const q of ['', 'team=France', 'team=Argentina']) {
      await home(page, 'reset');
      if (q) await page.goto(url(q));
      const w = await page.evaluate(() => { const b = document.querySelector('.tp-body'); return { sw: b.scrollWidth, cw: b.clientWidth }; });
      expect(w.sw, q).toBeLessThanOrEqual(w.cw);
    }
  });
  // 1 Dec 2026: the sections that render, in order, on a phone and on desktop, with no team and with one. The retired sections
  // are removed; on desktop shared.css's layout had shown two of them while they were only hidden
  for (const size of [{ width: 390, height: 844 }, { width: 1440, height: 900 }]) {
    test(`at ${size.width} wide the visible sections are the agreed ones, in order`, async ({ page }) => {
      await home(page, 'reset', size);
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
      await page.goto(url('team=France'));
      await expect(page.locator('#v1-p-team-title')).toHaveText('You\u2019re following France');
      expect(await page.evaluate(SHOWN)).toEqual(ORDER);
    });
  }
  // Plan around your matches goes to the planner on its own now (it used to press the removed Plan around your matches link)
  test('Plan around your matches opens the planner at its first question', async ({ page }) => {
    await home(page);
    await pick(page, 'France').click();
    const go = page.locator('[data-v1-plan]');
    await go.scrollIntoViewIfNeeded();
    await go.click();
    await expect(page.locator('#tp-home')).toBeHidden();
    await expect(page.locator('#tp-phone')).toHaveAttribute('data-fc', 'teams');
    await expect(page.locator('#tp-picker')).toBeVisible();
  });
  // Wrap-up 1 Dec 2026
  test('one newsletter sign-up: none in the footer', async ({ page }) => {
    await home(page);
    await expect(page.locator('.tp-foot-promo')).toHaveCount(0);
  });

  test('an idea\'s sheet has Add under the picture, on the right', async ({ page }) => {
    await home(page);
    await page.evaluate(() => { const b = document.createElement('button'); b.dataset.open = 'idea:i:syd-terrigal@5'; b.textContent = 'open'; document.getElementById('tp-phone').appendChild(b); b.click(); });
    const add = page.locator('.tp-pm-typerow .tp-pm-add');
    await expect(add).toBeVisible();
    const g = await add.evaluate((a) => { const r = a.getBoundingClientRect(), i = document.querySelector('.tp-idea-img').getBoundingClientRect(); return { right: Math.round(i.right - r.right), below: Math.round(r.top - i.bottom) }; });
    expect(g.right).toBe(0);
    expect(g.below).toBeGreaterThanOrEqual(0);
    await expect(page.locator('.tp-pm-acts .tp-pm-add')).toHaveCount(0);
  });
});

// 3 Dec 2026 (asked for): on a phone, Pick another team sits above Plan around your matches and opens the team grid in a
// sheet where the person is; picks add or take off teams, with a Save bar, and the page holds still. Not on desktop
test.describe('Phase 2: Pick another team', () => {
  test('on a phone it opens the grid in a sheet; picks add teams, Save closes it and the page holds still', async ({ page }) => {
    await home(page);
    await pick(page, 'France').click();
    const another = page.locator('#v1-p-pick [data-open="team"]');
    await expect(another).toHaveText('Pick another team');
    // just above Plan around your matches
    expect(await page.evaluate(() => document.querySelector('.v1-p-another').nextElementSibling.matches('.v1-p-plan'))).toBe(true);
    await another.scrollIntoViewIfNeeded();
    const at = await another.evaluate((e) => e.getBoundingClientRect().top);
    await another.click();
    const sheet = page.locator('#tp-pm');
    await expect(sheet).toBeVisible();
    await expect(page.locator('#tp-pm-title')).toHaveText('Pick another team');
    await expect(sheet.locator('[data-v1-team="France"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.locator('#tp-pm .tp-pm-save')).toBeHidden();   // no Save bar until something changes
    await sheet.locator('[data-v1-team="Wales"]').click();
    await expect(sheet).toBeVisible();   // stays open for more picks
    await expect(sheet.locator('[data-v1-team="Wales"]')).toHaveAttribute('aria-pressed', 'true');
    await expect(sheet.locator('[data-v1-team="Wales"]')).toBeFocused();
    await expect(page.locator('#tp-pm .tp-pm-save')).toBeVisible();
    await sheet.locator('[data-v1-team="Argentina"]').click();
    await expect(page.locator('#tp-pm')).toContainText('Argentina added.');
    await sheet.locator('[data-v1-team="France"]').click();
    await expect(page.locator('#tp-pm')).toContainText('France taken off.');
    await page.locator('#tp-pm [data-pm-save]').click();
    await expect(sheet).toBeHidden();
    await expect(page.locator('#v1-p-team-title')).toHaveText('You’re following Wales and Argentina');
    expect(await page.evaluate(() => window.tpPicker.state.picked)).toEqual(['Wales', 'Argentina']);
    await expect(another).toBeFocused();
    expect(Math.abs((await another.evaluate((e) => e.getBoundingClientRect().top)) - at)).toBeLessThanOrEqual(2);
  });

  test('not on desktop', async ({ page }) => {
    await home(page, 'reset', { width: 1440, height: 900 });
    await pick(page, 'France').click();
    await expect(page.locator('#v1-p-pick .v1-p-plan .tp-home-cta')).toBeVisible();
    await expect(page.locator('#v1-p-pick [data-open="team"]')).toBeHidden();
  });
});
