import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome } from './helpers.mjs';

test('#why mentions Chhota Udepur', async () => {
  assert.match((await loadHome()).querySelector('#why').textContent, /Chhota Udepur/);
});
test('#why lists 5 features', async () => {
  assert.equal((await loadHome()).querySelectorAll('#why [data-feature]').length, 5);
});
test('journey is an ordered list of 7 steps', async () => {
  const doc = await loadHome();
  assert.equal(doc.querySelectorAll('#journey ol > li').length, 7);
});
test('journey has a drawable path', async () => {
  assert.ok((await loadHome()).querySelector('#journey svg path[data-draw]'));
});
