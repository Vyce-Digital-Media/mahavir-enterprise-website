import { test } from 'node:test';
import assert from 'node:assert/strict';
import { access } from 'node:fs/promises';
import { loadHome, loadPage } from './helpers.mjs';

const { categoryPages } = await import('../src/data/categories.ts');
const { categories } = await import('../src/data/home.ts');

test('every home category card links to a built page', async () => {
  for (const c of categories) {
    const doc = await loadPage(c.href);
    assert.ok(doc.querySelector('main h1')?.textContent.trim(), c.href);
  }
});
test('six overview pages, each with header image, offers and an enquiry link', async () => {
  assert.equal(categoryPages.length, 6);
  for (const p of categoryPages) {
    const doc = await loadPage(`/${p.slug}`);
    assert.equal(doc.querySelector('main h1').textContent.trim(), p.title);
    assert.match(doc.querySelector('title').textContent, /Mahavir Enterprise/);
    assert.equal(doc.querySelector('meta[name="description"]').getAttribute('content'), p.description);
    assert.equal(doc.querySelectorAll('.offer-card').length, p.offers.length);
    const links = [...doc.querySelectorAll('a[href^="/contact?"]')];
    assert.ok(links.length >= 2, `${p.slug} enquiry links`);
    assert.match(links[0].getAttribute('href'), /interest=/);
    await access(new URL(`../public${p.image}-lg.webp`, import.meta.url));
    await access(new URL(`../public${p.image}-sm.webp`, import.meta.url));
  }
});
test('health formulations lists the 12 health categories', async () => {
  const doc = await loadPage('/health-formulations');
  assert.equal(doc.querySelectorAll('#health-categories .tile').length, 12);
});
test('copy has no em dashes', async () => {
  for (const p of categoryPages) assert.doesNotMatch(JSON.stringify(p), /—/, p.slug);
});
test('contact form has a hidden interest field', async () => {
  const doc = await loadPage('/contact');
  assert.ok(doc.querySelector('form[data-contact] input[type="hidden"][name="interest"]'));
});
test('home still renders 7 category cards', async () => {
  assert.equal((await loadHome()).querySelectorAll('#categories a.category-card').length, 7);
});
