import { readFile, readdir } from 'node:fs/promises';
import { parseHTML } from 'linkedom';
const dist = new URL('../dist/', import.meta.url);
export async function loadHtml() { return readFile(new URL('index.html', dist), 'utf8'); }
export async function loadHome() { const { document } = parseHTML(await loadHtml()); return document; }
export async function loadCss() {
  const dir = new URL('_astro/', dist);
  let files = [];
  try { files = (await readdir(dir)).filter(f => f.endsWith('.css')); } catch {}
  const parts = await Promise.all(files.map(f => readFile(new URL(f, dir), 'utf8')));
  const html = await loadHtml();
  const inline = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/g)].map(m => m[1]);
  return [...parts, ...inline].join('\n');
}
export async function loadPage(path) {
  const { document } = parseHTML(await readFile(new URL(`${path.replace(/^\//, '')}/index.html`, dist), 'utf8'));
  return document;
}
