// Version 2 (Phase 1), Your plan: adding, the sheet, Save & share and the game's saves.
// Split from v2.behaviour.spec.js on 2 Dec 2026; every test keeps its name. Every test also fails on a console error (helpers.js).
import { test, expect, SIZES, PAGE, settled } from './helpers.js';
import { V2, v2url, frameOf, openGame, kickAt, inGame, seePlaces, score, demoOf, playNow, game, state, pitchClick, WIDE, PHONE, openGameAt, showCard, planBtn, sheet, homeWithPlan } from './v2-helpers.js';

test.describe('Version 2', () => {
  for (const [name, size] of [['a phone', PHONE], ['desktop', WIDE]]) {
    test(`Your plan on ${name}: adding an article brings in the button with its count, and pressing Added takes it out again`, async ({ page }) => {
      const wide = size === WIDE;
      await page.setViewportSize(size);
      await page.goto(v2url('hifi'));
      const btn = planBtn(page), other = planBtn(page, 'header'), add = page.locator('#tp-reads [data-v2-add]').first();
      await expect(btn).toBeHidden(); await expect(other).toBeHidden();
      await expect(add).toHaveText('Add');
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      await add.click();
      await expect(add).toHaveText('Added');
      await expect(add).toHaveAttribute('aria-pressed', 'true');
      await expect(btn).toBeVisible();
      await expect(btn.locator('.v2-pb-n')).toHaveText('1');   // once the dot has flown in
      await expect(btn).toHaveAccessibleName('Your plan, 1 added');
      await expect(other).toBeHidden();   // one button, at the bottom right on a phone and on desktop
      await settled(page);
      await add.click();
      await expect(add).toHaveText('Add');
      await expect(add).toHaveAttribute('aria-pressed', 'false');
      await expect(btn).toBeHidden(); await expect(other).toBeHidden();
      expect(await page.evaluate(() => window.v2Saved.count())).toBe(0);
    });
  }

  test('Your plan, the sheet: Remove and Clear all can each be undone, Clear all asks first, and Escape goes back to what opened it', async ({ page }) => {
    await homeWithPlan(page, { arts: 2 });
    const sv = sheet(page), rows = sv.locator('.v2-sv-row'), btn = planBtn(page);
    await expect(btn.locator('.v2-pb-n')).toHaveText('2');
    await btn.click();
    await expect(sv).toBeVisible();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Your plan');
    await expect(rows).toHaveCount(2);
    await expect(sv.locator('.v2-sv-kind')).toHaveText(['Article', 'Article']);
    // Escape closes it, back to the button
    await page.keyboard.press('Escape');
    await expect(sv).toBeHidden();
    await expect(btn).toBeFocused();
    await btn.click();
    // Remove, then Undo
    const firstName = await rows.first().locator('b').textContent();
    await rows.first().locator('.v2-sv-rm').click();
    await expect(rows).toHaveCount(1);
    await expect(sv.locator('#v2-sv-undo')).toBeVisible();
    await expect(sv.locator('.v2-sv-undo')).toContainText(`Removed ${firstName}.`);
    await sv.locator('#v2-sv-undo').click();
    await expect(rows).toHaveCount(2);
    await expect(rows.first().locator('b')).toHaveText(firstName);   // back where it was
    await expect(sv.locator('#v2-sv-undo')).toHaveCount(0);
    // Clear all asks first, and Cancel keeps both
    await sv.locator('#v2-sv-clear').click();
    await expect(sv.locator('#v2-sv-cno')).toBeVisible();
    await expect(sv.locator('#v2-sv-cyes')).toBeVisible();
    await expect(sv.locator('#v2-sv-cq')).toContainText('Clear all 2 from your plan?');
    await sv.locator('#v2-sv-cno').click();
    await expect(sv.locator('#v2-sv-cyes')).toHaveCount(0);
    await expect(rows).toHaveCount(2);
    await sv.locator('#v2-sv-clear').click();
    await sv.locator('#v2-sv-cyes').click();
    await expect(rows).toHaveCount(0);
    await expect(sv.locator('.v2-sv-empty')).toBeVisible();
    await expect(sv.locator('.v2-sv-empty button')).toHaveCount(0);   // Play now and Or see all the places were removed (3 Dec 2026)
    await expect(sv.locator('#v2-sv-undo')).toBeVisible();
    await expect(sv.locator('#v2-sv-share')).toHaveCount(0);
    // Undo brings both back; cleared again, Escape closes, and with the plan button gone (and the menu out of sight) nothing is left to take focus
    await sv.locator('#v2-sv-undo').click();
    await expect(rows).toHaveCount(2);
    await sv.locator('#v2-sv-clear').click();
    await sv.locator('#v2-sv-cyes').click();
    await expect(sv.locator('.v2-sv-empty')).toBeVisible();
    await page.keyboard.press('Escape');
    await expect(sv).toBeHidden();
    await expect(btn).toBeHidden();
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tp-pick-v1')).added)).toEqual([]);
  });

  // Share and export options (30 Nov 2026; the shared component since 3 Dec 2026): Phase 2's options in its three groups, always all
  // there; Add to calendar and Add to maps list each match, watch party or place with a link for each app, or say there is nothing yet
  test('Your plan, Share and export options: Phase 2\'s options in its groups, with calendar and maps links for each app', async ({ page }) => {
    const ids = () => sheet(page).locator('.v2-ss-row').evaluateAll((els) => els.map((e) => e.id.replace('v2-ss-', '')));
    const toShare = async () => { await planBtn(page).click(); await sheet(page).locator('#v2-sv-share').click(); await expect(sheet(page).locator('#v2-sv-title')).toHaveText('Share and export options'); };
    // an article alone: every option is there, and calendar and maps say there is nothing yet
    await homeWithPlan(page, { arts: 1 });
    await toShare();
    expect(await sheet(page).locator('.cn-sub').allInnerTexts()).toEqual(['Share', 'Keep a copy', 'Open in your apps']);
    expect(await ids()).toEqual(['share', 'link', 'mailrow', 'copy', 'cal', 'maps', 'csv', 'sheet']);
    await sheet(page).locator('#v2-ss-cal').click();
    await expect(sheet(page).locator('.v2-ss-cal-none')).toHaveText('Nothing with a date yet. Pick a team and their matches show here.');
    await sheet(page).locator('#v2-ss-maps').click();
    await expect(sheet(page).locator('.v2-ss-cal-none')).toHaveText('Nothing to map yet. Places you add from Drop goal show here.');
    // a place and a team: the team's matches, each in Google Calendar and Outlook; the place in both maps. A watch party saved
    // before 3 Dec 2026 is left out, as Phase 1 hides watch parties until it has the data (window.v2Fans)
    await homeWithPlan(page, { kicks: ['the-rocks', 'wp-scotland-the-rocks'], team: 'Scotland' });
    await toShare();
    await sheet(page).locator('#v2-ss-cal').click();
    const cal = sheet(page).locator('#v2-ss-cal-list li');
    await expect(cal.filter({ hasText: 'Ireland v Scotland' })).toHaveCount(1);
    await expect(cal.filter({ hasText: /^Watch / })).toHaveCount(0);
    await expect(cal.first().locator('a')).toHaveText(['Google Calendar', 'Outlook']);
    await expect(cal.filter({ hasText: 'Ireland v Scotland' }).locator('a').first()).toHaveAttribute('href', /calendar\.google\.com.*dates=20271010/);
    await sheet(page).locator('#v2-ss-maps').click();
    await expect(sheet(page).locator('#v2-ss-cal-list li').first().locator('a')).toHaveText(['Google Maps', 'Apple Maps']);
  });


  test('Your plan, Save & share: it drills down with a back arrow, Copy plan shows the text, Email checks the address, and Escape goes back a step', async ({ page }) => {
    await homeWithPlan(page, { arts: 1, kicks: ['the-rocks'], team: 'Wales' });
    const sv = sheet(page), btn = planBtn(page);
    await btn.click();
    await expect(sv.locator('#v2-sv-back')).toBeHidden();
    const names = await sv.locator('.v2-sv-row b').allTextContents();
    expect(names).toHaveLength(5);   // Wales's 3 matches, then the 2 added (2 Dec 2026)
    const h = (await sv.boundingBox()).height;
    await sv.locator('#v2-sv-share').click();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Share and export options');
    await expect(sv.locator('#v2-sv-back')).toBeVisible();
    await expect(sv.locator('.v2-sv-row')).toHaveCount(0);
    expect(Math.abs((await sv.boundingBox()).height - h)).toBeLessThan(1);   // the sheet holds its height (check 10)
    // Copy plan: the text names what is saved, and the AI wording is different
    await sv.locator('#v2-ss-copy').click();
    await expect(sv.locator('#v2-ss-copy')).toHaveAttribute('aria-expanded', 'true');
    const pre = sv.locator('#v2-ss-peek-text');
    for (const n of names) await expect(pre).toContainText(n);
    await expect(pre).toContainText('Your plan: Rugby World Cup 2027 in NSW (following Wales)');
    const plain = await pre.textContent();
    await sv.locator('.tp-chip', { hasText: 'For AI assistant' }).click();
    await expect(sv.locator('.tp-chip', { hasText: 'For AI assistant' })).toHaveAttribute('aria-pressed', 'true');
    await expect(pre).toContainText('I am planning a trip to New South Wales');
    expect(await pre.textContent()).not.toBe(plain);
    for (const n of names) await expect(pre).toContainText(n);
    // For group chat (3 Dec 2026), next to Plain text: one line each, the matches with when and where, the rest by name, and a
    // link that opens the plan
    await expect(sv.locator('#v2-ss-fmt .tp-chip')).toHaveText(['Plain text', 'For group chat', 'For AI assistant']);
    await sv.locator('.tp-chip', { hasText: 'For group chat' }).click();
    await expect(sv.locator('#v2-ss-peek-label')).toHaveText('Short, with a link to your plan');
    await expect(pre).toContainText('Rugby World Cup 2027, following Wales');
    await expect(pre).toContainText('Sat 16 Oct, 7:45pm · England v Wales · Stadium Australia');
    await expect(pre).toContainText('The Rocks');
    await expect(pre).toContainText(/Who’s in\? The whole plan: http\S+\?(\S*&)?plan=/);
    // Email: a bad address is caught, a good one is sent (pretend)
    await sv.locator('#v2-ss-mailrow').click();
    await expect(sv.locator('#v2-ss-email')).toBeFocused();
    await expect(sv.locator('#v2-ss-peek-text')).toBeHidden();   // one row open at a time
    await sv.locator('#v2-ss-email').fill('not an address');
    await sv.locator('#v2-ss-send').click();
    await expect(sv.locator('#v2-ss-email-error')).toBeVisible();
    await expect(sv.locator('#v2-ss-email')).toHaveAttribute('aria-invalid', 'true');
    await sv.locator('#v2-ss-email').fill('sam@example.com');
    await sv.locator('#v2-ss-send').click();
    await expect(sv.locator('#v2-ss-sent-text')).toHaveText('Sent to sam@example.com');
    await expect(sv.locator('#v2-ss-note')).toHaveText('Sent to sam@example.com as a PDF. Check your inbox. It is still saved on this device too.');
    await expect(sv.locator('#v2-ss-again')).toBeFocused();
    // the back arrow and Escape both go back to the list; a second Escape closes
    await sv.locator('#v2-sv-back').click();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Your plan');
    await expect(sv.locator('.v2-sv-row')).toHaveCount(5);
    await sv.locator('#v2-sv-share').click();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Share and export options');
    await page.keyboard.press('Escape');
    await expect(sv).toBeVisible();
    await expect(sv.locator('#v2-sv-title')).toHaveText('Your plan');
    await expect(sv.locator('#v2-sv-back')).toBeHidden();
    await expect(sv.locator('.v2-sv-row')).toHaveCount(5);
    await page.keyboard.press('Escape');
    await expect(sv).toBeHidden();
    await expect(btn).toBeFocused();
  });

  // A pick puts the team's matches in Your plan (2 Dec 2026): first, by date, with no Remove; one outside NSW ends with its
  // city (its (Fan Zones and Villages TBA) is hidden in Phase 1 until there is data, 3 Dec 2026). They follow the team: a
  // switch swaps them, Follow no team takes them out, Clear all leaves them
  test('Your plan: the picked team\'s matches come first, those outside NSW name the city with no fan zones line, and they follow the team', async ({ page }) => {
    await homeWithPlan(page, { arts: 1 });
    const sv = sheet(page), btn = planBtn(page), rows = sv.locator('.v2-sv-row');
    await expect(btn.locator('.v2-pb-n')).toHaveText('1');
    await page.locator('#v2-p1-pick [data-v2-team="France"]').click();
    await expect(btn.locator('.v2-pb-n')).toHaveText('4');
    await expect(btn).toHaveAccessibleName('Your plan, 3 matches, 1 added');
    await btn.click();
    await expect(sv.locator('.v2-sv-count span')).toHaveText('3 matches, 1 added');
    await expect(sv.locator('.v2-sv-note')).toHaveText('With your team. Change team to change these.');
    await expect(sv.locator('.v2-sv-kind')).toHaveText(['Match', 'Match', 'Match', 'Article']);
    await expect(rows.locator('b').first()).toHaveText('France v USA');   // by date
    const lines = await sv.locator('.v2-sv-row--match .v2-sv-line').allTextContents();
    expect(lines).toEqual([
      'Sat 2 Oct, 5:45pm Sydney time · Melbourne',   // outside NSW, the city (3 Dec 2026)
      'Sat 9 Oct, 7:45pm Sydney time · Brisbane',
      'Sun 17 Oct, 7:45pm Sydney time \u00b7 Sydney Football Stadium, Sydney',
    ]);
    // the two interstate matches carry the dashed Interstate tag by the name; the NSW one doesn't
    const tags = sv.locator('.v2-sv-row--match .tp-tag--away');
    await expect(tags).toHaveText(['Interstate', 'Interstate']);
    expect(await tags.first().evaluate((e) => getComputedStyle(e).borderTopStyle)).toBe('dashed');
    await expect(rows.nth(2).locator('.tp-tag')).toHaveCount(0);
    await expect(sv.locator('.v2-sv-row--match .v2-sv-rm')).toHaveCount(0);
    // Clear all clears only what was added, and says the matches stay
    await sv.locator('#v2-sv-clear').click();
    await expect(sv.locator('#v2-sv-cq')).toHaveText('Clear the 1 you added? Your team and its matches stay.');
    await sv.locator('#v2-sv-cyes').click();
    await expect(sv.locator('.v2-sv-kind')).toHaveText(['Match', 'Match', 'Match']);
    await expect(sv.locator('#v2-sv-clear')).toHaveCount(0);
    await expect(sv.locator('.v2-sv-count span')).toHaveText('3 matches');
    // Copy plan lists them under Matches
    await sv.locator('#v2-sv-share').click();
    await sv.locator('#v2-ss-copy').click();
    await expect(sv.locator('#v2-ss-peek-text')).toContainText('Matches\n- France v USA (interstate): Sat 2 Oct, 5:45pm Sydney time · Melbourne\n');
    await expect(sv.locator('#v2-ss-peek-text')).not.toContainText(/fan zone|village/i);
    await sv.locator('#v2-sv-x').click();
    await expect(sv).toBeHidden();
    // a switch swaps them: Scotland has no NSW match, so every one ends with its city
    await page.locator('#v2-p1-pick [data-v2-team="Scotland"]').click();
    await expect(btn.locator('.v2-pb-n')).toHaveText('3');
    await btn.click();
    await expect(rows.locator('b')).toHaveText(['Scotland v Uruguay', 'Ireland v Scotland', 'Scotland v Portugal']);
    for (const l of await sv.locator('.v2-sv-line').allTextContents()) expect(l).toMatch(/Sydney time · \w[\w ]*$/);
    await expect(sv.locator('.tp-tag--away')).toHaveCount(3);
    await sv.locator('#v2-sv-x').click();
    // Follow no team takes them out; with nothing added the button goes
    await page.locator('#v2-p1-pick [data-v2-clear]').click();
    await expect(btn).toBeHidden();
    // nothing about the matches is stored: they come from the pick
    expect(await page.evaluate(() => JSON.parse(localStorage.getItem('tp-pick-v1')).added)).toEqual([]);
  });

  test('Your plan from the game: Add on a card counts on the card, the count opens the list over the game, and Remove there flips the card back', async ({ page }) => {
    const f = await openGame(page, 'Scotland');   // no NSW match: a goal lands on a place (no watch parties in Phase 1, 3 Dec 2026)
    await score(page, f);
    const g = inGame(page), sv = sheet(page), save = g.locator('#dg-r-save'), plan = g.locator('#dg-r-plan');
    await expect(save).toHaveText('Add');
    await expect(plan).toBeHidden();
    await save.click();
    await expect(save).toHaveText('Added');
    await expect(plan).toHaveText('1 added · Your plan');
    // the page's own button is not shown inside the game
    await expect(planBtn(page)).toBeHidden();
    await plan.click();
    await expect(sv).toBeVisible();
    await expect(page.locator('#v2-play')).toBeVisible();
    // Scotland's 3 matches (none in NSW) come first, then the place
    await expect(sv.locator('.v2-sv-row')).toHaveCount(4);
    await expect(sv.locator('.v2-sv-kind')).toHaveText(['Match', 'Match', 'Match', 'Place']);
    await expect(sv.locator('.v2-sv-row b').last()).toHaveText(await g.locator('#dg-r-name').textContent());
    await sv.locator('.v2-sv-rm').click();
    await expect(sv.locator('.v2-sv-row')).toHaveCount(3);
    await expect(sv.locator('.v2-sv-rm')).toHaveCount(0);
    await expect(save).toHaveText('Add');
    await expect(save).toHaveAttribute('aria-pressed', 'false');
    await expect(plan).toBeHidden();
    await sv.locator('#v2-sv-x').click();
    await expect(sv).toBeHidden();
    await g.locator('#dg-r-again').click();
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-play')).toBeHidden();
    await page.waitForTimeout(600);   // Home catches up as the game leaves
    await expect(planBtn(page).locator('.v2-pb-n')).toHaveText('3');   // the team's matches stay
  });

  test('Your plan from the game: one thing added shows on Home\'s button once the game is closed, and the button opens the list', async ({ page }) => {
    const f = await openGame(page, 'Scotland');
    await score(page, f);
    const g = inGame(page);
    await g.locator('#dg-r-save').click();
    await expect(g.locator('#dg-r-plan')).toHaveText('1 added · Your plan');
    await g.locator('#dg-r-again').click();
    await page.locator('#v2-play-close').click();
    await expect(page.locator('#v2-play')).toBeHidden();
    const btn = planBtn(page);
    await expect(btn).toBeVisible();
    await expect(btn.locator('.v2-pb-n')).toHaveText('4');   // Scotland's 3 matches and the place
    await btn.click();
    await expect(sheet(page)).toBeVisible();
    await expect(sheet(page).locator('.v2-sv-kind').last()).toHaveText('Place');
  });
});
