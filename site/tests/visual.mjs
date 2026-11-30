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
  results.push('reduced-motion ok');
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
  console.log(results.join('\n'));
} finally {
  await browser.close(); server.kill();
}
