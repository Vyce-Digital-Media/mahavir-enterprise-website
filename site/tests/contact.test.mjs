import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadPage } from './helpers.mjs';

const { buildPayload } = await import('../src/scripts/contact-payload.ts');
const page = () => loadPage('/contact');

test('payload: key, subject with company, products joined, fields copied', () => {
  const fd = new FormData();
  fd.set('name', 'Ravi Shah'); fd.set('company', 'Herbal Co'); fd.set('email', 'r@x.in'); fd.set('message', 'Need 500kg');
  fd.set('botcheck', '');
  const p = buildPayload(fd, ['Amla', 'Arjun'], 'KEY123');
  assert.equal(p.access_key, 'KEY123');
  assert.equal(p.subject, 'New enquiry — Herbal Co');
  assert.equal(p.from_name, 'Mahavir Enterprise Website');
  assert.equal(p.products, 'Amla, Arjun');
  assert.equal(p.name, 'Ravi Shah');
  assert.equal(p.message, 'Need 500kg');
});
test('payload: subject falls back to name; no products -> "None"', () => {
  const fd = new FormData(); fd.set('name', 'Ravi Shah');
  const p = buildPayload(fd, [], 'K');
  assert.equal(p.subject, 'New enquiry — Ravi Shah');
  assert.equal(p.products, 'None');
});
test('payload: the form field "products" does not override the list', () => {
  const fd = new FormData(); fd.set('name', 'A'); fd.set('products', 'stale');
  assert.equal(buildPayload(fd, ['Tulsi'], 'K').products, 'Tulsi');
});

test('page: one h1; form posts to web3forms', async () => {
  const doc = await page();
  assert.equal(doc.querySelectorAll('h1').length, 1);
  const f = doc.querySelector('form[data-contact]');
  assert.equal(f.getAttribute('method').toUpperCase(), 'POST');
  assert.equal(f.getAttribute('action'), 'https://api.web3forms.com/submit');
});
test('page: required fields have labels and required attr', async () => {
  const doc = await page();
  for (const n of ['name', 'email', 'phone', 'message']) {
    const el = doc.querySelector(`[name="${n}"]`);
    assert.ok(el?.hasAttribute('required'), n);
    assert.ok(doc.querySelector(`label[for="${el.id}"]`), `label ${n}`);
  }
});
test('page: honeypot, redirect and access_key hidden fields', async () => {
  const doc = await page();
  const hp = doc.querySelector('input[name="botcheck"]');
  assert.ok(hp && hp.closest('[aria-hidden="true"]'), 'honeypot hidden');
  assert.ok(doc.querySelector('input[type="hidden"][name="redirect"]'));
  assert.ok(doc.querySelector('input[type="hidden"][name="access_key"]'));
});
test('page: enquiry type select with 4 options', async () => {
  const opts = [...(await page()).querySelectorAll('select[name="enquiry_type"] option')].map((o) => o.textContent.trim());
  assert.deepEqual(opts, ['Product enquiry', 'Custom formulation', 'Sample request', 'Other']);
});
test('page: both offices and the email are listed', async () => {
  const t = (await page()).querySelector('main').textContent;
  assert.match(t, /Ambavadi, Ahmedabad/);
  assert.match(t, /Chhota Udepur/);
  assert.match(t, /info@mahavirenterprise\.com/);
});
test('page: WhatsApp button hidden while number is empty', async () => {
  assert.equal((await page()).querySelector('a[href^="https://wa.me/"]'), null);
});
test('page: success and error panels exist and start hidden', async () => {
  const doc = await page();
  assert.ok(doc.querySelector('[data-form-success]').hasAttribute('hidden'));
  const err = doc.querySelector('[data-form-error]');
  assert.ok(err.hasAttribute('hidden'));
  assert.ok(err.querySelector('a[href^="mailto:info@mahavirenterprise.com"]'));
});
