import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPage } from './helpers.mjs';
const page = () => loadPage('/about');

test('about: one h1 that mentions the brand story', async () => {
  const h1 = (await page()).querySelectorAll('h1');
  assert.equal(h1.length, 1);
  assert.match(h1[0].textContent, /Rooted in Botanicals/);
});
test('about: sections in order', async () => {
  const ids = [...(await page()).querySelectorAll('main section[id]')].map((s) => s.id);
  const want = ['story', 'values', 'chhota-udepur', 'journey', 'identification', 'locations', 'enquire'];
  assert.deepEqual(ids.filter((i) => want.includes(i)), want);
});
test('about: 4 values', async () => {
  assert.equal((await page()).querySelectorAll('#values [data-value]').length, 4);
});
test('about: 2 locations with map links', async () => {
  const doc = await page();
  const locs = doc.querySelectorAll('#locations [data-location]');
  assert.equal(locs.length, 2);
  for (const l of locs) assert.match(l.querySelector('a').getAttribute('href'), /^https:\/\/www\.google\.com\/maps\/search\/\?api=1&query=/);
});
test('about: mentions Chhota Udepur, no group companies', async () => {
  const t = (await page()).querySelector('main').textContent;
  assert.match(t, /Chhota Udepur/);
  assert.doesNotMatch(t, /Minerals|Life Science/);
});
test('about: every section has an h2', async () => {
  for (const s of (await page()).querySelectorAll('main section[id]')) assert.ok(s.querySelector('h2'), s.id);
});
