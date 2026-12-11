import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome, loadPage, loadCss } from './helpers.mjs';

const pages = async () => [await loadHome(), await loadPage('/botanical-raw-materials'), await loadPage('/about'), await loadPage('/contact')];

// Product photos are excluded: cards are re-rendered by search and filters after the wipe runs.
test('every content image wipes in', async () => {
  for (const doc of await pages()) for (const img of doc.querySelectorAll('main img:not(.pc-media img)')) assert.ok(img.hasAttribute('data-wipe'), img.getAttribute('src'));
});
test('visible h2 headings split into words', async () => {
  for (const doc of await pages()) for (const h of doc.querySelectorAll('main h2:not(.sr-only)')) assert.ok(h.hasAttribute('data-split'), h.textContent.trim().slice(0, 40));
});
test('cards lift', async () => {
  const sel = '.category-card, .pillar, .value-card, .loc-card, .side-card, [data-product], .sus';
  for (const doc of await pages()) for (const c of doc.querySelectorAll(sel)) assert.ok(c.hasAttribute('data-lift'), c.className);
});
test('home R&D has an industries marquee with a duplicated, hidden copy', async () => {
  const { industries } = await import('../src/data/home.ts');
  const m = (await loadHome()).querySelector('#rnd [data-marquee]');
  assert.ok(m);
  assert.equal(m.querySelectorAll('li').length, industries.length * 2);
  assert.ok(m.querySelector('[aria-hidden="true"]'));
});
test('wipe and split hiding only under html.js:not(.motion-off)', async () => {
  const css = (await loadCss()).replace(/\s+/g, '');
  const rules = [...css.matchAll(/([^{}]+)\{[^{}]*(clip-path:inset\(100%|translate:0110%|transform:translateY\(110%\))[^{}]*\}/g)].map((m) => m[1]);
  assert.ok(rules.length >= 2, 'found hiding rules');
  for (const r of rules) assert.match(r, /html\.js:not\(\.motion-off\)/, r);
});
test('marquee animation only when motion is allowed', async () => {
  const css = (await loadCss()).replace(/\s+/g, '');
  const i = css.search(/animation:[^;}]*marquee/);
  assert.ok(i > -1, 'marquee animation present');
  const before = css.slice(0, i);
  assert.ok(before.lastIndexOf('prefers-reduced-motion:no-preference') > before.lastIndexOf('}}'), 'inside no-preference media query');
});
