import type { Group, Product } from '../data/products/index';
import { photoAlt } from './photo';
import { filterProducts, type Query } from './filter';
import { enquiryStore } from './enquiry-store';

const PAGE = 24;
const BANNER_EVERY = 6;

export function initCatalogue(): void {
  const grid = document.querySelector<HTMLElement>('[data-grid]');
  const dataEl = document.getElementById('products-data');
  const cardTpl = document.querySelector<HTMLTemplateElement>('#tpl-card');
  const bannerTpl = document.querySelector<HTMLTemplateElement>('#tpl-banner');
  if (!grid || !dataEl || !cardTpl || !bannerTpl) return;

  const all: Product[] = JSON.parse(dataEl.textContent || '[]');
  const search = document.querySelector<HTMLInputElement>('[data-search]');
  const partSel = document.querySelector<HTMLSelectElement>('[data-part]');
  const chips = [...document.querySelectorAll<HTMLButtonElement>('[data-group-chip]')];
  const more = document.querySelector<HTMLButtonElement>('[data-load-more]');
  const count = document.querySelector<HTMLElement>('[data-count]');
  const empty = document.querySelector<HTMLElement>('[data-empty]');
  const store = enquiryStore();

  const q: Query = { text: '', group: 'All', part: 'All' };
  let shown = PAGE;
  let results = all;

  function card(p: Product): HTMLElement {
    const el = (cardTpl!.content.firstElementChild as HTMLElement).cloneNode(true) as HTMLElement;
    el.dataset.id = p.id;
    const set = (f: string, v?: string) => {
      const n = el.querySelector<HTMLElement>(`[data-f="${f}"]`);
      if (!n) return;
      if (v) n.textContent = v;
      else (f === 'botanical' ? n.parentElement! : n).remove();
    };
    const img = el.querySelector<HTMLImageElement>('[data-f="img"]');
    if (img && p.image) {
      img.src = `${p.image}-480.webp`;
      img.srcset = `${p.image}-480.webp 480w, ${p.image}-800.webp 800w`;
      img.alt = photoAlt(p);
    } else img?.remove();
    set('group', p.group); set('part', p.part); set('name', p.name); set('botanical', p.botanical); set('english', p.english);
    el.querySelector<HTMLElement>('[data-add]')!.dataset.name = p.name;
    return el;
  }

  function syncButtons(items = store.list()) {
    grid!.querySelectorAll<HTMLButtonElement>('[data-add]').forEach((b) => {
      const on = items.includes(b.dataset.name || '');
      b.setAttribute('aria-pressed', String(on));
      b.querySelector('[data-add-label]')!.textContent = on ? 'Added to enquiry' : 'Add to enquiry';
      b.querySelector('[data-add-icon]')!.textContent = on ? '✓' : '+';
    });
  }

  function render() {
    const frag = document.createDocumentFragment();
    results.slice(0, shown).forEach((p, i) => {
      frag.append(card(p));
      if ((i + 1) % BANNER_EVERY === 0 && i + 1 < results.length) frag.append(bannerTpl!.content.cloneNode(true));
    });
    grid!.replaceChildren(frag);
    const visible = Math.min(shown, results.length);
    if (count) count.textContent = `Showing ${visible} of ${results.length}`;
    if (more) more.parentElement!.hidden = visible >= results.length;
    if (empty) empty.hidden = results.length > 0;
    syncButtons();
    window.dispatchEvent(new CustomEvent('catalogue:render'));
  }

  function apply() { results = filterProducts(all, q); shown = PAGE; render(); }

  let t: number | undefined;
  search?.addEventListener('input', () => { clearTimeout(t); t = window.setTimeout(() => { q.text = search.value; apply(); }, 150); });
  partSel?.addEventListener('change', () => { q.part = partSel.value; apply(); });
  chips.forEach((c) => c.addEventListener('click', () => {
    chips.forEach((x) => x.setAttribute('aria-pressed', String(x === c)));
    q.group = (c.dataset.groupChip as Group | 'All') || 'All';
    apply();
  }));
  more?.addEventListener('click', () => {
    const first = Math.min(shown, results.length);
    shown += PAGE;
    render();
    // Keep keyboard users in place: move focus to the first newly shown product.
    const next = grid!.querySelectorAll<HTMLElement>('[data-product]')[first];
    if (next) { next.tabIndex = -1; next.focus({ preventScroll: false }); }
  });
  grid.addEventListener('click', (e) => {
    const b = (e.target as HTMLElement).closest<HTMLButtonElement>('[data-add]');
    if (!b) return;
    const name = b.dataset.name || '';
    if (store.list().includes(name)) store.remove(name); else store.add(name);
  });
  window.addEventListener('enquiry:change', (e) => syncButtons((e as CustomEvent<string[]>).detail));

  // Deep link: /botanical-raw-materials?group=Spices or ?q=tulsi
  const params = new URLSearchParams(location.search);
  const g = params.get('group');
  const chip = chips.find((c) => c.dataset.groupChip === g);
  if (chip) { chips.forEach((x) => x.setAttribute('aria-pressed', String(x === chip))); q.group = g as Group; }
  if (params.get('q') && search) { search.value = params.get('q')!; q.text = search.value; }
  if (chip || params.get('q')) apply(); else syncButtons();
}
