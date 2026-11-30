import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { loadCss, loadHtml } from './helpers.mjs';

const src = () => readFile(new URL('../src/scripts/motion.ts', import.meta.url), 'utf8');

test('motion checks reduced-motion before registering ScrollTrigger', async () => {
  const s = await src();
  const rm = s.indexOf("prefers-reduced-motion: reduce");
  const reg = s.indexOf('registerPlugin(ScrollTrigger)');
  assert.ok(rm > -1 && reg > -1 && rm < reg);
});
test('tilt is skipped on touch (hover: none)', async () => {
  assert.match(await src(), /\(hover: none\)/);
});
test('failure falls back to motion-off', async () => {
  assert.match(await src(), /motion-off/);
});
test('reveal hiding only applies under html.js', async () => {
  const css = (await loadCss()).replace(/\s+/g, '');
  assert.match(css, /html\.js:not\(\.motion-off\)\[data-reveal\]\{opacity:0/);
});
test('motion script is bundled into the page', async () => {
  assert.match(await loadHtml(), /<script[^>]+type="module"[^>]*src="\/_astro\/[^"]+\.js"/);
});
test('inline failsafe un-hides content if motion never starts', async () => {
  const html = await loadHtml();
  assert.match(html, /setTimeout\([\s\S]*motion-ready[\s\S]*motion-off/);
});
