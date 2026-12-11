import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadHome } from './helpers.mjs';

test('exactly one h1', async () => {
  assert.equal((await loadHome()).querySelectorAll('h1').length, 1);
});
test('hero CTAs: Explore Products -> #categories, Enquire Now -> /contact', async () => {
  const links = [...(await loadHome()).querySelectorAll('#hero a')];
  assert.ok(links.some(a => /Explore Products/.test(a.textContent) && a.getAttribute('href') === '#categories'));
  assert.ok(links.some(a => /Enquire Now/.test(a.textContent) && a.getAttribute('href') === '/contact'));
});
test('7 category cards + 1 enquiry card', async () => {
  const doc = await loadHome();
  assert.equal(doc.querySelectorAll('#categories a.category-card').length, 7);
  const enq = doc.querySelectorAll('#categories a.category-card--enquire');
  assert.equal(enq.length, 1);
  assert.equal(enq[0].getAttribute('href'), '/contact');
});
test('stock images are marked as placeholders; client images are not', async () => {
  const imgs = [...(await loadHome()).querySelectorAll('main img')];
  assert.ok(imgs.length >= 8);
  for (const i of imgs) {
    assert.ok(i.getAttribute('alt')?.trim(), `alt on ${i.getAttribute('src')}`);
    assert.ok(i.getAttribute('width') && i.getAttribute('height'), `size on ${i.getAttribute('src')}`);
    const stock = i.getAttribute('src').startsWith('/images/stock/');
    assert.equal(i.getAttribute('data-placeholder'), stock ? 'stock' : null, `marker on ${i.getAttribute('src')}`);
  }
});
test('hero image eager, the rest lazy', async () => {
  const doc = await loadHome();
  assert.equal(doc.querySelector('#hero img').getAttribute('loading'), 'eager');
  for (const i of doc.querySelectorAll('main img:not(#hero img)')) assert.equal(i.getAttribute('loading'), 'lazy');
});
test('parallax and tilt hooks exist', async () => {
  const doc = await loadHome();
  assert.ok(doc.querySelector('#hero [data-parallax]'));
  assert.equal(doc.querySelectorAll('#categories [data-tilt]').length, 7);
});
test('hero badge does not present GAP as a certification seal', async () => {
  const badge = (await loadHome()).querySelector('.hero-badge');
  assert.ok(badge);
  assert.match(badge.textContent, /initiated/i);
  assert.ok(![...badge.querySelectorAll('*')].some(el => el.children.length === 0 && el.textContent.trim() === 'GAP'), 'standalone GAP seal');
});
