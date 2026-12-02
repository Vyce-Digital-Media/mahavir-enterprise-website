// Visual QA: full-page screenshots + layout assertions on the built site.
// Run: npm run build && node tests/visual.mjs
import { spawn } from 'node:child_process';
import assert from 'node:assert/strict';
import { chromium } from 'playwright';

const PORT = 4329;
const server = spawn('npx', ['astro', 'preview', '--port', String(PORT)], { stdio: 'ignore' });
const url = `http://localhost:${PORT}/`;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
for (let i = 0; i < 40; i++) { try { await fetch(url); break; } catch { await wait(250); } }

const browser = await chromium.launch();
const results = [];
try {
  for (const width of [1440, 768, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    await page.goto(url, { waitUntil: 'networkidle' });
    // scroll through so reveals/scroll-triggers fire, then back to top
    const h = await page.evaluate(() => document.body.scrollHeight);
    for (let y = 0; y < h; y += 500) { await page.mouse.wheel(0, 500); await wait(60); }
    await wait(1200);
    await page.evaluate(() => window.scrollTo(0, 0)); await wait(400);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(overflow <= 0, `horizontal overflow of ${overflow}px at ${width}`);
    const hidden = await page.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0').length);
    assert.equal(hidden, 0, `${hidden} reveal elements still hidden at ${width}`);
    const clipped = await page.evaluate(() => [...document.querySelectorAll('[data-wipe]')].filter((e) => /inset\(100%/.test(getComputedStyle(e).clipPath)).length);
    assert.equal(clipped, 0, `${clipped} images still wiped out at ${width}`);
    const wordsDown = await page.evaluate(() => [...document.querySelectorAll('[data-split] .wi')].filter((e) => getComputedStyle(e).transform !== 'none' && new DOMMatrix(getComputedStyle(e).transform).m42 > 1).length);
    assert.equal(wordsDown, 0, `${wordsDown} heading words still hidden at ${width}`);
    const menuVisible = await page.locator('[data-menu-btn]').isVisible();
    assert.equal(menuVisible, width < 1024, `menu button visible=${menuVisible} at ${width}`);
    if (width >= 1024) {
      const dots = await page.$$eval('#journey .dot', (d) => d.map((e) => Math.round(e.getBoundingClientRect().top + e.getBoundingClientRect().height / 2)));
      const lineY = await page.$eval('#journey .journey-line--h', (s) => { const r = s.getBoundingClientRect(); return Math.round(r.top + r.height / 2); });
      assert.ok(dots.every((y) => Math.abs(y - lineY) <= 2), `journey dots ${dots} off line ${lineY}`);
    }
    await page.screenshot({ path: `qa/home-${width}.png`, fullPage: true });
    results.push(`${width}px ok`);
    await page.close();
  }
  // Deep link: opening /#faq must show in-view content without scrolling
  const dl = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await dl.goto(url + '#faq', { waitUntil: 'networkidle' });
  await wait(1500);
  const dlHidden = await dl.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => {
    const r = e.getBoundingClientRect(); return r.top < innerHeight && getComputedStyle(e).opacity === '0';
  }).length);
  assert.equal(dlHidden, 0, `${dlHidden} in-view elements hidden after deep link to #faq`);
  // Scrolling back up from a deep link reveals content above
  await dl.evaluate(() => window.scrollTo(0, 0)); await wait(1500);
  const upHidden = await dl.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => {
    const r = e.getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0 && getComputedStyle(e).opacity === '0';
  }).length);
  assert.equal(upHidden, 0, `${upHidden} elements hidden after scrolling up from deep link`);
  results.push('deep link ok');
  // Reduced motion: nothing hidden, without scrolling
  const rm = await browser.newPage({ viewport: { width: 1440, height: 900 }, reducedMotion: 'reduce' });
  await rm.goto(url, { waitUntil: 'networkidle' });
  const rmHidden = await rm.evaluate(() => [...document.querySelectorAll('[data-reveal]')].filter((e) => getComputedStyle(e).opacity === '0').length);
  assert.equal(rmHidden, 0, 'reduced-motion hides content');
  const rmClipped = await rm.evaluate(() => [...document.querySelectorAll('[data-wipe]')].filter((e) => getComputedStyle(e).clipPath !== 'none').length);
  assert.equal(rmClipped, 0, 'reduced-motion clips images');
  results.push('reduced-motion ok');
  // Hover lift on desktop
  const hv = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await hv.goto(url, { waitUntil: 'networkidle' });
  const card = hv.locator('#quality .pillar').first();
  await card.scrollIntoViewIfNeeded(); await wait(1200);
  const before = await card.evaluate((e) => getComputedStyle(e).translate);
  await card.hover(); await wait(700);
  const after = await card.evaluate((e) => getComputedStyle(e).translate);
  assert.notEqual(before, after, 'card lifts on hover');
  results.push('hover lift ok');
  // Touch: cards get their in-view state while scrolling
  const tctx = await browser.newContext({ viewport: { width: 375, height: 800 }, hasTouch: true, isMobile: true });
  const tp = await tctx.newPage();
  await tp.goto(url, { waitUntil: 'networkidle' });
  await tp.locator('#quality .pillar').first().scrollIntoViewIfNeeded(); await wait(800);
  assert.ok((await tp.locator('[data-lift].is-inview').count()) > 0, 'touch in-view state');
  await tctx.close();
  results.push('touch in-view ok');
  // JS disabled: nothing hidden
  const ctx = await browser.newContext({ javaScriptEnabled: false });
  const nj = await ctx.newPage(); await nj.goto(url);
  const njShot = await nj.locator('#faq').isVisible();
  assert.ok(njShot, 'FAQ visible without JS');
  results.push('no-js ok');
  // Mobile menu toggles aria-expanded
  const m = await browser.newPage({ viewport: { width: 360, height: 800 } });
  await m.goto(url, { waitUntil: 'networkidle' });
  await m.click('[data-menu-btn]');
  assert.equal(await m.getAttribute('[data-menu-btn]', 'aria-expanded'), 'true');
  assert.ok(await m.locator('#mobile-menu').isVisible());
  await m.screenshot({ path: 'qa/menu-360.png' });
  results.push('mobile menu ok');
  // Enquiry list -> contact chips -> demo submit
  const ctx2 = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const c = await ctx2.newPage();
  await c.goto(url + 'botanical-raw-materials/', { waitUntil: 'networkidle' });
  const adds = c.locator('[data-add]');
  await adds.nth(0).click(); await adds.nth(1).click();
  assert.equal(await adds.nth(0).getAttribute('aria-pressed'), 'true');
  assert.ok(await c.locator('[data-enquiry-pill]').isVisible(), 'pill visible');
  // search filters the grid
  await c.fill('[data-search]', 'withania'); await wait(400);
  assert.ok((await c.locator('[data-product]').count()) >= 2, 'search results');
  await c.fill('[data-search]', 'zzzzqq'); await wait(400);
  assert.ok(await c.locator('[data-empty]').isVisible(), 'empty state');
  await c.goto(url + 'contact/', { waitUntil: 'networkidle' });
  assert.equal(await c.locator('[data-product-chips] .p-chip').count(), 2, 'chips on contact');
  await c.fill('#f-name', 'Test Buyer'); await c.fill('#f-email', 't@example.com'); await c.fill('#f-phone', '9999999999'); await c.fill('#f-msg', 'Need samples');
  await c.click('form[data-contact] button[type="submit"]');
  await c.waitForSelector('[data-form-success]:not([hidden])', { timeout: 4000 });
  results.push('enquiry list + demo submit ok');
  // Network failure with a key: error shown, input kept
  await c.goto(url + 'contact/', { waitUntil: 'networkidle' });
  await c.route('https://api.web3forms.com/**', (r) => r.abort());
  await c.evaluate(() => { document.querySelector('input[name="access_key"]').value = 'TEST-KEY'; });
  await c.fill('#f-name', 'Test Buyer'); await c.fill('#f-email', 't@example.com'); await c.fill('#f-phone', '9999999999'); await c.fill('#f-msg', 'Keep me');
  await c.click('form[data-contact] button[type="submit"]');
  await c.waitForSelector('[data-form-error]:not([hidden])', { timeout: 4000 });
  assert.equal(await c.inputValue('#f-msg'), 'Keep me');
  assert.ok(await c.locator('[data-form-error] a[href^="mailto:"]').isVisible());
  results.push('send failure ok');
  await ctx2.close();
  console.log(results.join('\n'));
} finally {
  await browser.close(); server.kill();
}
