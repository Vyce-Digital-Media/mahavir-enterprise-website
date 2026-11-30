import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome, loadHtml } from './helpers.mjs';

const TITLES = ['Botanical Raw Materials', 'Powders, Tea Cuts & Tinctures', 'Health Formulations',
  'Clinically Studied Branded Ingredients', 'CO₂ Extracts & Oleoresins', 'Debittered Phytochemicals',
  'R&D & Custom Formulation'];

test('data: 7 categories in brief order', async () => {
  const { categories } = await import('../src/data/home.ts');
  assert.deepEqual(categories.map(c => c.title), TITLES);
});
test('data: confirmed email', async () => {
  const { site } = await import('../src/data/home.ts');
  assert.equal(site.email, 'info@mahavirenterprise.com');
});
test('page: no group-company names or old email typo', async () => {
  assert.doesNotMatch(await loadHtml(), /Minerals|Life Science|enterpirse/);
});
test('header: Enquire link to /contact', async () => {
  const doc = await loadHome();
  assert.ok([...doc.querySelectorAll('header a')].some(a => a.getAttribute('href') === '/contact' && /Enquire/.test(a.textContent)));
});
test('header: menu toggle is accessible', async () => {
  const btn = (await loadHome()).querySelector('header button[aria-controls]');
  assert.ok(btn, 'menu button with aria-controls');
  assert.equal(btn.getAttribute('aria-expanded'), 'false');
});
test('footer: both office addresses', async () => {
  const t = (await loadHome()).querySelector('footer').textContent;
  assert.match(t, /Ambavadi, Ahmedabad/);
  assert.match(t, /Chhota Udepur/);
});
