// Phase 2 (public/wireframes/experimental/frame.html): screenshots compared pixel for pixel with their baselines, the
// before picture for the move to the high fidelity design (13 Dec 2026). Any change to a token, a style or a component that
// moves what Phase 2 shows fails here, so a PR meant to change nothing (tokens mapped to today's values) proves it, and a PR
// meant to restyle one component shows exactly which screens it moved.
//
// On a phone (390 x 844) and on desktop (1440 x 900), the main flow start to finish: Home, the four questions, the plan
// page, the open plan in each view (Calendar, List, Map), a day, an idea, a match and Share. The page scrolls inside the
// phone (.tp-body), so Home and the plan page are taken one screen at a time, top to bottom (`-1`, `-2`, ...), as a person
// scrolls them. Named p2-<size>-<state>.png. Add a state here when a part is built or restyled.
import { test, expect, settle } from './helpers.js';
import { URL, PHONE, toPlan } from './experimental-helpers.js';

const SIZES = { phone: PHONE, desktop: { width: 1440, height: 900 } };
// Drop goal playing itself on Home (how to play) is never at the same moment twice, so it is covered in every shot
const shot = (page) => ({ mask: [page.locator('iframe[title^="Drop goal playing itself"]')] });
// With the plan or a sheet open, the plan page's idea photos behind it land a few pixels apart from run to run (14 Dec 2026:
// the desktop share and plan-map shots failed on photos behind the dark area only), so they are hidden for the shot (a mask
// would draw over the sheet too); the sheet is what these shots check
// (14 Dec 2026, PR 882: the stadium pictures behind the desktop share sheet shifted too, so every picture in the page behind goes)
// (14 Dec 2026, PR 884: the day sheet's desktop shot caught the page's idea pictures, drawn as backgrounds, and the phone plan-map
// shot caught the Home / Plan / Play bar part way through stepping back; both go behind a sheet, so both are hidden too)
const behind = (page) => ({ ...shot(page), style: '#tp-phone > .cn-body img, #tp-phone > .cn-body .ph-img, #tp-phone .v1-ic-img, #tp-phone .tp-cap-wrap { visibility: hidden !important; }' });

// The questions, one step at a time (Wales, 13 to 20 Oct, Sydney CBD), as toPlan walks them
const ask = async (page) => { await page.goto(URL); await settle(page); await page.getByText('Plan your 3rd half', { exact: true }).first().click(); await settle(page); };
const teams = async (page) => { await ask(page); await page.locator('button:visible', { hasText: /Wales/ }).first().click(); await settle(page); };
const dates = async (page) => {
  await teams(page);
  await page.getByRole('button', { name: /Next: your dates/ }).click();
  await page.locator('button.tp-cal-d[aria-label="Wed 13 Oct"]:visible').click();
  await page.locator('button.tp-cal-d[aria-label="Wed 20 Oct"]:visible').click();
  await settle(page);
};
const matches = async (page) => { await dates(page); await page.getByRole('button', { name: /^Next/ }).last().click(); await settle(page); };
const stay = async (page) => {
  await matches(page);
  await page.getByRole('button', { name: /Next: your stay/ }).click();
  await page.getByRole('button', { name: 'Sydney CBD' }).first().click();
  await settle(page);
};
// The plan with one idea added, so the calendar, the list and the map each have something planned on them
const plan = async (page) => { await toPlan(page); await page.locator('.v1-ic:not(.v1-ic--trip) .tp-add').first().click(); await settle(page); };
const open = async (page, view) => {
  await plan(page);
  await page.locator('#tp-tl-toggle').click(); await settle(page);
  if (view) { await page.locator(`.rb-view-b[data-rb-view="${view}"]:visible`).first().click(); await settle(page); }
};

// Screens: what shows in the window
const SCREENS = {
  'q-teams': teams,
  'q-dates': dates,
  'q-matches': matches,
  'q-stay': stay,
  'plan-calendar': (page) => open(page),
  'plan-list': (page) => open(page, 'list'),
  'plan-map': (page) => open(page, 'map'),
  // The day the idea was added to: its sheet on a phone, the sidebar on desktop
  'day': async (page) => { await open(page); await page.locator('#pc .v1-pc-d:visible').first().click(); await settle(page); },
  'idea': async (page) => { await toPlan(page); await page.locator('.v1-ic:not(.v1-ic--trip) .v1-ic-main').first().click(); await settle(page); },
  'match': async (page) => { await toPlan(page); await page.locator('#tp-phone [data-open^="match:"]:visible').first().click(); await settle(page); },
  'share': async (page) => { await open(page); await page.locator('#tp-tl-share').click(); await settle(page); },
};
// Pages: taken a screen at a time from the top
const PAGES = {
  home: async (page) => { await page.goto(URL); await settle(page); },
  'plan-page': toPlan,
};

// The page's scroller, its height and the window's
const metrics = (page) => page.evaluate(() => { const b = document.querySelector('#tp-phone .tp-body'); return { h: b.scrollHeight, v: b.clientHeight }; });
const scrollTo = async (page, y) => { await page.evaluate((y) => { document.querySelector('#tp-phone .tp-body').scrollTop = y; }, y); await settle(page); };

for (const [size, viewport] of Object.entries(SIZES)) {
  test.describe(`Phase 2 · ${size}`, () => {
    test.use({ viewport });

    for (const [state, run] of Object.entries(SCREENS)) {
      test(state, async ({ page }) => {
        await run(page);
        await expect(page).toHaveScreenshot(`p2-${size}-${state}.png`, state.startsWith('q-') ? shot(page) : behind(page));
      });
    }

    for (const [state, run] of Object.entries(PAGES)) {
      test(`${state}, top to bottom`, async ({ page }) => {
        test.setTimeout(120_000);
        await run(page);
        await scrollTo(page, 0);
        const { h, v } = await metrics(page);
        // A screen at a time, edge to edge; the last one sits on the foot
        const step = v, stops = [];
        for (let y = 0; y < h - v - 8; y += step) stops.push(y);
        stops.push(h - v);
        for (const [i, y] of stops.entries()) {
          await scrollTo(page, y);
          await expect.soft(page).toHaveScreenshot(`p2-${size}-${state}-${i + 1}.png`, shot(page));
        }
      });
    }
  });
}
