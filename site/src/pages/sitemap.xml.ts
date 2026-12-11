// sitemap.xml built from the page list, so new category pages are included automatically.
import type { APIRoute } from 'astro';
import { categoryPages } from '../data/categories';

const STATIC = ['/', '/botanical-raw-materials/', '/about/', '/contact/', '/privacy/'];

export const GET: APIRoute = ({ site }) => {
  const origin = (site?.toString() ?? 'https://mahavirenterprise.com/').replace(/\/$/, '');
  const paths = [...STATIC, ...categoryPages.map((p) => `/${p.slug}/`)];
  const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${paths.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n')}
</urlset>
`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml' } });
};
