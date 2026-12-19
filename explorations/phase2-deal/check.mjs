// Run against the default Phase 2 picker, e.g. node check.mjs http://localhost:3000
import { chromium } from 'playwright';
import assert from 'node:assert/strict';
const url = new URL('wireframes/experimental/frame.html?desktop&tp-now=2027-09-01', process.argv[2]);
const browser = await chromium.launch({executablePath:process.env.CHROMIUM || undefined});
try {
  const page = await browser.newPage({viewport:{width:1440,height:900}});
  const errors = [];
  page.on('pageerror', err => errors.push(err.message));
  page.setDefaultTimeout(8000);
  await page.goto(url.href,{timeout:90000,waitUntil:'domcontentloaded'});
  const search = page.locator('.tf-find-in'), matches = page.locator('.deal-local .deal-choice'), away = page.locator('.deal-away .deal-choice');
  const team = name => page.locator('.tf-fan [data-v1-team="'+name+'"]');
  const choose = async name => { await search.fill(name); await search.press('Enter'); };
  const settled = () => page.evaluate(() => Promise.all([...document.querySelectorAll('.deal-turn')].flatMap(t=>t.getAnimations().map(a=>a.finished))));
  const screen = async name => {
    if (process.env.SHOTS) await page.screenshot({path:process.env.SHOTS + '/' + name + '.png'});
  };
  await search.waitFor({timeout:30000});
  await page.evaluate(()=>document.fonts.ready);
  const names = await page.locator('.tf-fan [data-v1-team]').evaluateAll(cards => cards.map(card =>
    [card.dataset.v1Team, card.querySelector('.tf-code .deal-country')?.textContent]));
  assert.equal(names.length,24);
  for (const [team, name] of names) assert.equal(name, team === 'USA' ? 'United States' : team);
  await page.evaluate(() => {
    window.deals = [];
    const original = Element.prototype.animate;
    Element.prototype.animate = function (frames, options) {
      const a = original.call(this,frames,options);
      if (this.matches('.deal-turn') && !window.motionChecked) {
        window.deals.push(a);
        a.pause();
      }
      return a;
    };
  });
  await choose('Italy');
  assert.deepEqual(await page.evaluate(()=>window.deals.map(a=>a.effect.getTiming().delay)),[0,130,260]);
  await page.waitForTimeout(800);
  await page.evaluate(()=>window.deals.forEach(a=>a.currentTime=218));
  const badge = page.locator('#tp-cap .v1-nb');
  await page.waitForFunction(() => {
    const b = document.querySelector('#tp-cap .v1-nb');
    return b && !b.hidden && b.getBoundingClientRect().top >= 0;
  });
  assert.equal(await badge.locator('.v1-nb-n').textContent(),'1');
  await screen('motion');
  await page.evaluate(()=>{window.motionChecked = true;window.deals.forEach(a=>a.play());});
  assert.equal(await matches.count(),2);
  await settled();
  await page.waitForTimeout(600);
  assert.equal(await page.locator('.deal-front').count(),0);
  assert.equal(await matches.first().getAttribute('aria-pressed'),'false');
  assert.equal(await away.count(),1);
  const flags = card => card.locator('.deal-codes img').evaluateAll(images =>
    images.map(img => img.getAttribute('src')));
  assert.deepEqual(await flags(matches.first()), ['flags/italy.svg','flags/romania.svg']);
  assert.deepEqual(await flags(away.first()), ['flags/southafrica.svg','flags/italy.svg']);
  await screen('mixed');
  await page.evaluate(()=>{window.deals = [];});
  await page.keyboard.press('Tab');
  assert(await matches.first().evaluate(el=>el===document.activeElement));
  await page.keyboard.press('Space');
  assert(await page.evaluate(()=>window.tpPicker.goingTo(window.tpPicker.match('Mon 11 Oct|Italy v Romania'))));
  await choose('Romania');
  assert.equal(await matches.count(),2);
  assert.equal(await matches.first().locator('.tf-code').count(),2);
  assert.equal(await matches.first().getAttribute('aria-pressed'),'true');
  await team('Italy').press('Enter');
  assert.equal(await matches.count(),1);
  assert.equal(await matches.first().getAttribute('aria-pressed'),'true');
  await matches.first().click();
  assert.equal(await matches.first().getAttribute('aria-pressed'),'false');
  await team('Romania').press('Space');
  assert.equal(await matches.count(),0);
  await choose('Argentina');
  await page.waitForTimeout(800);
  assert.equal(await matches.count(),0);
  await settled();
  assert.equal(await away.count(),3);
  assert.equal(await page.locator('#deal-nsw').count(),0);
  assert.deepEqual(await page.locator('.deal-host').allTextContents(),['Brisbane','Melbourne','Adelaide']);
  assert.match(await page.locator('.deal-heading').innerText(),/Argentina play interstate only/);
  await screen('away');
  await away.first().click();
  assert.equal(await away.first().getAttribute('aria-pressed'),'true');
  assert(await page.evaluate(()=>window.tpPicker.goingTo(window.tpPicker.match('Mon 4 Oct|Argentina v Canada'))));
  await page.locator('.deal-watch').first().click();
  await page.locator('.tp-pm-instead').click();
  await page.getByText('Where to watch it in NSW',{exact:true}).first().waitFor();
  await screen('watch');
  assert.equal(await away.first().getAttribute('aria-pressed'),'false');
  await page.keyboard.press('Escape');
  await page.locator('.tp-pm-watch').waitFor({state:'hidden'});
  await page.waitForTimeout(400);
  await page.emulateMedia({reducedMotion:'reduce'});
  for (const name of ['France','Italy','Australia','England','Ireland','Portugal','Japan','Fiji']) await choose(name);
  assert.equal(await matches.count(),9);
  assert.equal(await page.locator('.deal-front').count(),0);
  for (const width of [1440,1080,390,320]) {
    await page.setViewportSize({width,height:900});
    await page.locator('.deal-heading').evaluate(el=>el.scrollIntoView({block:'start'}));
    await page.waitForTimeout(250);
    const sizes = await page.locator('.deal-choice').evaluateAll(els=>els.map(el=>{
      const side = el.querySelector('.deal-face');
      return [side.offsetWidth,side.offsetHeight,side.scrollWidth<=side.offsetWidth,el.getBoundingClientRect().right<=innerWidth];
    }));
    console.log(width, [...new Set(sizes.map(s=>s.join('/')))]);
    const cardSize = await page.locator('.tf-fan .tf-card').first().evaluate(el=>[el.offsetWidth,el.offsetHeight]);
    assert(sizes.every(s=>s[0]===cardSize[0] && s[1]===cardSize[1] && s[2] && s[3]));
    assert(await page.locator('.deal-codes').evaluateAll(rows => rows.every(row => {
      const flags = [...row.querySelectorAll('img')];
      return flags.length === 2 && flags.every(img => img.naturalWidth && img.alt === '') &&
        flags[0].offsetTop === flags[1].offsetTop;
    })));
    assert(await page.locator('.deal-face').evaluateAll(els=>els.every(el=>getComputedStyle(el).borderRadius === getComputedStyle(document.querySelector('.tf-fan .tf-card')).borderRadius)));
    await page.locator('#deal-inter').evaluate(el=>el.scrollIntoView({block:'start'}));
    await screen('inter'+width);
    await page.locator('.deal-heading').evaluate(el=>el.scrollIntoView({block:'start'}));
    await screen('grid'+width);
  }
  await page.setViewportSize({width:390,height:844});
  await page.locator('[data-v1-done]').click();
  await page.locator('[data-v1-change]').waitFor();
  assert.equal(await matches.count(),9);
  await page.locator('[data-v1-change]').click();
  await page.locator('[data-v1-clear]').click();
  await choose('France');
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.locator(':focus').getAttribute('data-v1-team'),'Italy');
  await page.keyboard.press('Space');
  assert.equal(await matches.count(),3);
  await page.locator('[data-v1-done]').click();
  await matches.first().click();
  await page.locator('[data-v1-plan]').click();
  await page.waitForTimeout(700);
  await screen('plan');
  assert(await page.evaluate(()=>window.tpPicker.goingTo(window.tpPicker.match('Mon 11 Oct|Italy v Romania'))));
  assert.equal(await page.locator('#v1-p-team').isVisible(),false);
  assert.deepEqual(errors,[]);
  console.log('Phase 2 card checks passed');
} finally { await browser.close(); }
