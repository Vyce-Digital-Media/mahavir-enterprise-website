import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPage } from './helpers.mjs';

const { filterProducts } = await import('../src/scripts/filter.ts');
const { products } = await import('../src/data/products/index.ts');
const names = (l) => l.map((p) => p.name);
const page = () => loadPage('/botanical-raw-materials');

test('filter: text matches common name', () => {
  assert.ok(names(filterProducts(products, { text: 'ashwa' })).includes('Ashwagandha'));
});
test('filter: text matches botanical name', () => {
  assert.ok(names(filterProducts(products, { text: 'withania' })).includes('Ashwagandha'));
});
test('filter: trims and ignores case, matches english name', () => {
  assert.ok(names(filterProducts(products, { text: '  LIQUORICE ' })).includes('Mulethi'));
});
test('filter: group only returns that group', () => {
  const r = filterProducts(products, { group: 'Spices' });
  assert.ok(r.length > 0 && r.every((p) => p.group === 'Spices'));
});
test('filter: part filter matches any listed part', () => {
  const r = filterProducts(products, { part: 'Peel' });
  assert.ok(names(r).includes('Anar'));
});
test('filter: text and group combine', () => {
  const r = filterProducts(products, { text: 'terminalia', group: 'Unani Herbs' });
  assert.ok(r.length >= 2 && r.every((p) => p.group === 'Unani Herbs'));
});
test('filter: no match returns empty', () => {
  assert.deepEqual(filterProducts(products, { text: 'zzzzqq' }), []);
});
test('filter: All means no restriction', () => {
  assert.equal(filterProducts(products, { group: 'All', part: 'All', text: '' }).length, products.length);
});

test('page: one h1', async () => {
  assert.equal((await page()).querySelectorAll('h1').length, 1);
});
test('page: 24 product cards server-rendered', async () => {
  assert.equal((await page()).querySelectorAll('[data-product]').length, 24);
});
test('page: an inline enquiry banner after every 6 cards', async () => {
  const doc = await page();
  const grid = doc.querySelector('[data-grid]');
  const kids = [...grid.children];
  assert.equal(doc.querySelectorAll('[data-grid] [data-inline-enquiry]').length, 4);
  kids.forEach((el, i) => { if (el.hasAttribute('data-inline-enquiry')) assert.equal(kids.slice(0, i).filter((k) => k.hasAttribute('data-product')).length % 6, 0); });
});
test('page: labelled search input', async () => {
  const doc = await page();
  const input = doc.querySelector('input[type="search"]');
  assert.ok(input);
  assert.ok(doc.querySelector(`label[for="${input.id}"]`));
});
test('page: 7 group chips with counts', async () => {
  const chips = [...(await page()).querySelectorAll('[data-group-chip]')];
  assert.equal(chips.length, 7);
  for (const c of chips) assert.match(c.textContent, /\d/);
});
test('page: every card has an add-to-enquiry button with data-name', async () => {
  for (const c of (await page()).querySelectorAll('[data-product]')) {
    const b = c.querySelector('button[data-add]');
    assert.ok(b && b.getAttribute('data-name'), 'button');
    assert.match(b.textContent, /Add to enquiry/);
  }
});
test('page: botanical names in <em>', async () => {
  const doc = await page();
  assert.ok(doc.querySelectorAll('[data-product] em').length >= 20);
});
test('page: load more button and hidden empty state', async () => {
  const doc = await page();
  assert.ok(doc.querySelector('button[data-load-more]'));
  assert.ok(doc.querySelector('[data-empty]').hasAttribute('hidden'));
});
test('page: full data embedded for the client script', async () => {
  const json = (await page()).querySelector('script#products-data')?.textContent;
  assert.ok(JSON.parse(json).length >= 280);
});
test('page: the card grid is not a live region (only the count announces)', async () => {
  const doc = await page();
  assert.equal(doc.querySelector('[data-grid]').hasAttribute('aria-live'), false);
  assert.equal(doc.querySelector('[data-count]').getAttribute('aria-live'), 'polite');
});
