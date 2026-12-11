import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

const mod = () => import('../src/data/products/index.ts');
const GROUPS = ['Indian Herbs', 'Imported Herbs', 'Unani Herbs', 'Spices', 'Herbal Oils', 'Natural Minerals'];

test('all six groups present with products; total >= 280', async () => {
  const { products, GROUPS: G, groupCounts } = await mod();
  assert.deepEqual(G, GROUPS);
  const c = groupCounts(products);
  for (const g of GROUPS) assert.ok(c[g] > 0, g);
  assert.ok(products.length >= 280, `total ${products.length}`);
});
test('no placeholder dashes or empty fields', async () => {
  const { products } = await mod();
  for (const p of products) for (const [k, v] of Object.entries(p)) {
    assert.ok(typeof v === 'string' && v.trim() !== '', `${p.id}.${k} empty`);
    assert.ok(!/--/.test(v), `${p.id}.${k}="${v}"`);
  }
});
test('ids are unique slugs', async () => {
  const { products } = await mod();
  const ids = products.map(p => p.id);
  assert.equal(new Set(ids).size, ids.length);
  for (const id of ids) assert.match(id, /^[a-z0-9]+(-[a-z0-9]+)*$/);
});
test('names are Title Case, not all caps', async () => {
  const { products } = await mod();
  for (const p of products) assert.notEqual(p.name, p.name.toUpperCase(), p.name);
});
test('known misspellings are corrected', async () => {
  const json = await readFile(new URL('../src/data/products/raw-materials.json', import.meta.url), 'utf8');
  for (const bad of [/WITHNIA/i, /TERMINLIA/i, /SOMNEFERA/i, /CURUMA /i, /Glycyrrhiza glabra/]) {
    if (String(bad) === '/Glycyrrhiza glabra/') { assert.match(json, bad); continue; }
    assert.doesNotMatch(json, bad);
  }
  const { products } = await mod();
  const ash = products.find(p => /^Ashwagandha$/.test(p.name));
  assert.equal(ash?.botanical, 'Withania somnifera');
  const apricot = products.find(p => p.name === 'Apricot');
  assert.ok(!apricot || apricot.botanical !== 'Bixa orellana');
});
test('corrections CSV lists every botanical change', async () => {
  const csv = await readFile(new URL('../../docs/client-review/botanical-name-corrections.csv', import.meta.url), 'utf8');
  const rows = csv.trim().split('\n');
  assert.match(rows[0], /^group,common_name,original,corrected,note$/);
  assert.ok(rows.length > 50, `${rows.length} rows`);
});
test('parts() returns normalised part values', async () => {
  const { products, parts } = await mod();
  const ps = parts(products);
  assert.ok(ps.includes('Root') && ps.includes('Seed') && ps.includes('Fruit'));
  assert.ok(ps.every(p => p === p[0].toUpperCase() + p.slice(1)));
});
test('uncertain identifications are flagged VERIFY for the client', async () => {
  const csv = await readFile(new URL('../../docs/client-review/botanical-name-corrections.csv', import.meta.url), 'utf8');
  for (const name of ['Kamarkas']) {
    const row = csv.split('\n').find((r) => r.split(',')[1] === name);
    assert.ok(row && /VERIFY/.test(row), `${name} flagged`);
  }
});

test('client photo names applied: Kulthi is horse gram', async () => {
  const { products } = await mod();
  assert.equal(products.find((p) => p.name === 'Kulthi')?.botanical, 'Macrotyloma uniflorum');
});
test('every product has a photo at two sizes', async () => {
  const { access } = await import('node:fs/promises');
  const { products } = await mod();
  for (const p of products) {
    assert.equal(p.image, `/images/products/${p.id}`, p.id);
    for (const w of [480, 800]) await access(new URL(`../public${p.image}-${w}.webp`, import.meta.url));
  }
});
test('no orphan product photos', async () => {
  const { readdir } = await import('node:fs/promises');
  const { products } = await mod();
  const ids = new Set(products.map((p) => p.id));
  for (const f of await readdir(new URL('../public/images/products/', import.meta.url))) {
    assert.ok(ids.has(f.replace(/-(480|800)\.webp$/, '')), f);
  }
});
