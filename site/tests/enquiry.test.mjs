import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome } from './helpers.mjs';

const { createEnquiryStore } = await import('../src/scripts/enquiry-store.ts');

function memStorage() {
  const m = new Map();
  return { getItem: (k) => (m.has(k) ? m.get(k) : null), setItem: (k, v) => m.set(k, String(v)), removeItem: (k) => m.delete(k), _m: m };
}
const throwing = { getItem() { throw new Error('denied'); }, setItem() { throw new Error('denied'); }, removeItem() { throw new Error('denied'); } };

test('add then list', () => {
  const s = createEnquiryStore(memStorage());
  s.add('Ashwagandha');
  assert.deepEqual(s.list(), ['Ashwagandha']);
});
test('adding the same product twice keeps one entry', () => {
  const s = createEnquiryStore(memStorage());
  s.add('Amla'); s.add('Amla');
  assert.deepEqual(s.list(), ['Amla']);
});
test('remove', () => {
  const s = createEnquiryStore(memStorage());
  s.add('Amla'); s.add('Arjun'); s.remove('Amla');
  assert.deepEqual(s.list(), ['Arjun']);
});
test('persists under mahavir-enquiry', () => {
  const st = memStorage();
  createEnquiryStore(st).add('Tulsi');
  assert.deepEqual(JSON.parse(st._m.get('mahavir-enquiry')), ['Tulsi']);
  assert.deepEqual(createEnquiryStore(st).list(), ['Tulsi']);
});
test('throwing storage still works in memory', () => {
  const s = createEnquiryStore(throwing);
  s.add('Neem');
  assert.deepEqual(s.list(), ['Neem']);
});
test('null storage works', () => {
  const s = createEnquiryStore(null);
  s.add('Neem'); s.clear();
  assert.deepEqual(s.list(), []);
});
test('onChange fires with the list', () => {
  const s = createEnquiryStore(memStorage());
  let got; s.onChange((x) => (got = x));
  s.add('Kesar');
  assert.deepEqual(got, ['Kesar']);
});
test('layout has the enquiry pill', async () => {
  assert.ok((await loadHome()).querySelector('a[data-enquiry-pill][href="/contact"]'));
});
test('header nav links Products to the catalogue', async () => {
  const links = [...(await loadHome()).querySelectorAll('header nav a')];
  assert.ok(links.some((a) => a.getAttribute('href') === '/botanical-raw-materials'));
});
test('site config exists with empty keys (demo mode)', async () => {
  const s = await import('../src/data/site.ts');
  assert.equal(s.WEB3FORMS_KEY, '');
  assert.equal(s.WHATSAPP, '');
});
test('nav links work from any page (no bare #anchors)', async () => {
  const { nav } = await import('../src/data/home.ts');
  for (const n of nav) assert.ok(n.href.startsWith('/'), n.href);
});
