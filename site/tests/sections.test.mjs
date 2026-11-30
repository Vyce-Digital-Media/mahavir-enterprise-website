import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome } from './helpers.mjs';

const ORDER = ['categories', 'why', 'journey', 'quality', 'sustainability', 'rnd', 'faq', 'enquire'];

test('home sections appear in spec order', async () => {
  const ids = [...(await loadHome()).querySelectorAll('main section[id]')].map(s => s.id).filter(id => ORDER.includes(id));
  assert.deepEqual(ids, ORDER);
});
test('FAQ uses 6 native details/summary', async () => {
  const d = (await loadHome()).querySelectorAll('#faq details');
  assert.equal(d.length, 6);
  for (const x of d) assert.ok(x.querySelector('summary'));
});
test('enquiry banner links to /contact', async () => {
  assert.ok((await loadHome()).querySelector('#enquire a[href="/contact"]'));
});
test('one h1 and an h2 in every section', async () => {
  const doc = await loadHome();
  assert.equal(doc.querySelectorAll('h1').length, 1);
  for (const s of doc.querySelectorAll('main section[id]:not(#hero)')) assert.ok(s.querySelector('h2'), `h2 in #${s.id}`);
});
