import type { Group, Product } from '../data/products/index';

export type Query = { text?: string; group?: Group | 'All'; part?: string | 'All' };

const norm = (s: string) => s.toLowerCase().normalize('NFKD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ').trim();

/** Case-insensitive search across common, botanical and English names, plus group and part filters. */
export function filterProducts(list: Product[], q: Query): Product[] {
  const text = norm(q.text ?? '');
  const group = q.group && q.group !== 'All' ? q.group : null;
  const part = q.part && q.part !== 'All' ? q.part : null;
  return list.filter((p) => {
    if (group && p.group !== group) return false;
    if (part && !(p.part ?? '').split('/').map((s) => s.trim()).includes(part)) return false;
    if (!text) return true;
    return norm(`${p.name} ${p.botanical ?? ''} ${p.english ?? ''}`).includes(text);
  });
}
