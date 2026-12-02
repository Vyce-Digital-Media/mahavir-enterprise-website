import { buildPayload } from './contact-payload';
import { enquiryStore } from './enquiry-store';

/** Reads the Web3Forms key from the form's hidden access_key field (empty = demo mode). */
export function initContactForm(): void {
  const form = document.querySelector<HTMLFormElement>('form[data-contact]');
  if (!form) return;
  const chipsEl = form.querySelector<HTMLElement>('[data-product-chips]');
  const emptyEl = form.querySelector<HTMLElement>('[data-products-empty]');
  const hidden = form.querySelector<HTMLInputElement>('input[name="products"]');
  const success = document.querySelector<HTMLElement>('[data-form-success]');
  const error = document.querySelector<HTMLElement>('[data-form-error]');
  const submit = form.querySelector<HTMLButtonElement>('button[type="submit"]');
  const store = enquiryStore();

  function renderChips(items = store.list()) {
    if (!chipsEl) return;
    chipsEl.replaceChildren(...items.map((name) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'p-chip'; b.dataset.remove = name;
      b.setAttribute('aria-label', `Remove ${name}`);
      b.append(name, Object.assign(document.createElement('span'), { textContent: '×', ariaHidden: 'true' }));
      return b;
    }));
    if (emptyEl) emptyEl.hidden = items.length > 0;
    if (hidden) hidden.value = items.join(', ');
  }
  chipsEl?.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-remove]');
    if (b) store.remove(b.dataset.remove!);
  });
  window.addEventListener('enquiry:change', (e) => renderChips((e as CustomEvent<string[]>).detail));
  renderChips();

  if (new URLSearchParams(location.search).get('sent') === '1' && success) { form.hidden = true; success.hidden = false; }

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;
    error && (error.hidden = true);
    const key = (form.elements.namedItem('access_key') as HTMLInputElement | null)?.value.trim() ?? '';
    const payload = buildPayload(new FormData(form), store.list(), key);
    if (payload.botcheck) return; // spam
    submit && (submit.disabled = true, submit.dataset.label = submit.textContent || '', submit.textContent = 'Sending…');
    try {
      if (!key) {
        console.info('[contact] demo mode — not sent:', payload);
        await new Promise((r) => setTimeout(r, 600));
      } else {
        const res = await fetch('https://api.web3forms.com/submit', {
          method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(payload),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || data.success === false) throw new Error(data.message || `HTTP ${res.status}`);
      }
      store.clear();
      form.hidden = true;
      if (success) { success.hidden = false; success.focus(); }
    } catch (err) {
      console.warn('[contact] send failed', err);
      if (error) { error.hidden = false; error.focus(); }
    } finally {
      if (submit) { submit.disabled = false; submit.textContent = submit.dataset.label || 'Send enquiry'; }
    }
  });
}
