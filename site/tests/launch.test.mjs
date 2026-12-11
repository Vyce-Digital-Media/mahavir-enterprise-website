import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFile, access } from 'node:fs/promises';
import { loadHome, loadPage } from './helpers.mjs';

const dist = new URL('../dist/', import.meta.url);
const { categoryPages } = await import('../src/data/categories.ts');

test('every page has canonical, share image and favicon', async () => {
  for (const path of ['/', '/about', '/contact', '/privacy', '/botanical-raw-materials', ...categoryPages.map((p) => `/${p.slug}`)]) {
    const doc = path === '/' ? await loadHome() : await loadPage(path);
    const canonical = doc.querySelector('link[rel="canonical"]')?.getAttribute('href');
    assert.ok(canonical?.startsWith('https://mahavirenterprise.com/') && canonical.endsWith('/'), `${path} canonical ${canonical}`);
    assert.match(doc.querySelector('meta[property="og:image"]').getAttribute('content'), /\/brand\/og-image\.jpg$/);
    assert.ok(doc.querySelector('link[rel="icon"][href="/brand/favicon-32.png"]'), path);
  }
});
test('home has Organization structured data', async () => {
  const ld = JSON.parse((await loadHome()).querySelector('script[type="application/ld+json"]').textContent);
  assert.equal(ld['@type'], 'Organization');
  assert.equal(ld.name, 'Mahavir Enterprise');
});
test('sitemap lists every page; robots points to it', async () => {
  const xml = await readFile(new URL('sitemap.xml', dist), 'utf8');
  for (const p of ['/', '/about/', '/contact/', '/privacy/', '/botanical-raw-materials/', ...categoryPages.map((c) => `/${c.slug}/`)]) {
    assert.ok(xml.includes(`<loc>https://mahavirenterprise.com${p}</loc>`), p);
  }
  assert.match(await readFile(new URL('robots.txt', dist), 'utf8'), /Sitemap: https:\/\/mahavirenterprise\.com\/sitemap\.xml/);
});
test('404 page exists and is not indexed', async () => {
  const { parseHTML } = await import('linkedom');
  const { document } = parseHTML(await readFile(new URL('404.html', dist), 'utf8'));
  assert.equal(document.querySelector('meta[name="robots"]').getAttribute('content'), 'noindex');
  assert.ok(document.querySelector('a[href="/contact"]'));
});
test('privacy page is linked from the footer and the contact form', async () => {
  assert.ok((await loadHome()).querySelector('footer a[href="/privacy"]'));
  assert.ok((await loadPage('/contact')).querySelector('form a[href="/privacy"]'));
  assert.match((await loadPage('/privacy')).querySelector('h1').textContent, /Privacy/);
});
test('brand files exist', async () => {
  for (const f of ['favicon-32.png', 'favicon-48.png', 'apple-touch-icon.png', 'og-image.jpg']) await access(new URL(`../public/brand/${f}`, import.meta.url));
});
test('embedded product JSON escapes <', async () => {
  const html = await readFile(new URL('botanical-raw-materials/index.html', dist), 'utf8');
  const json = html.match(/id="products-data"[^>]*>([\s\S]*?)<\/script>/)[1];
  assert.ok(!json.includes('<'));
  assert.equal(JSON.parse(json).length, 286);
});
