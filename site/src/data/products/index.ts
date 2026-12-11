// Botanical raw materials catalogue.
// Source: the client's old site (mahavirenterprise.com), with botanical names corrected.
// Every correction is listed in docs/client-review/botanical-name-corrections.csv for client approval.
import data from './raw-materials.json' with { type: 'json' };

export type Group = 'Indian Herbs' | 'Imported Herbs' | 'Unani Herbs' | 'Spices' | 'Herbal Oils' | 'Natural Minerals';
export type Product = { id: string; name: string; group: Group; botanical?: string; english?: string; part?: string; image?: string };

export const GROUPS: Group[] = ['Indian Herbs', 'Imported Herbs', 'Unani Herbs', 'Spices', 'Herbal Oils', 'Natural Minerals'];
export const products = data as Product[];

export function groupCounts(list: Product[]): Record<Group, number> {
  const c = Object.fromEntries(GROUPS.map((g) => [g, 0])) as Record<Group, number>;
  for (const p of list) c[p.group]++;
  return c;
}

/** Splits a part like "Seed / Peel" into its individual parts. */
export function partsOf(p: Product): string[] {
  return (p.part ?? '').split('/').map((s) => s.trim()).filter(Boolean);
}

/** Distinct individual parts, most common first. */
export function parts(list: Product[]): string[] {
  const n = new Map<string, number>();
  for (const p of list) for (const x of partsOf(p)) n.set(x, (n.get(x) ?? 0) + 1);
  return [...n.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([k]) => k);
}
