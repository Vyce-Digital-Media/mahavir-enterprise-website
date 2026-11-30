import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome, loadHtml, loadCss } from './helpers.mjs';

test('html has lang=en', async () => {
  const doc = await loadHome();
  assert.equal(doc.documentElement.getAttribute('lang'), 'en');
});
test('title names Mahavir Enterprise', async () => {
  const doc = await loadHome();
  assert.match(doc.querySelector('title').textContent, /Mahavir Enterprise/);
});
test('meta description is non-empty', async () => {
  const doc = await loadHome();
  assert.ok(doc.querySelector('meta[name="description"]')?.getAttribute('content')?.trim());
});
test('brand green token is present', async () => {
  assert.match((await loadCss()).toLowerCase(), /#2e651a/);
});
test('js class is added before paint', async () => {
  assert.match(await loadHtml(), /documentElement\.classList\.add\(['"]js['"]\)/);
});
test('content is never hidden by opacity:0 outside html.js', async () => {
  const css = (await loadCss()).replace(/\s+/g, '');
  const rules = [...css.matchAll(/([^{}]+)\{[^{}]*opacity:0[;}]/g)].map(m => m[1]);
  for (const sel of rules) {
    if (/^(@|from|to|\d)/.test(sel)) continue;
    assert.ok(sel.split(',').every(s => s.includes('.js')), `unscoped opacity:0 on ${sel}`);
  }
});
