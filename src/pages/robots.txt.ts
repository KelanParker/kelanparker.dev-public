import type { APIRoute } from 'astro';

/**
 * robots.txt (2026-12-10): public indexing, with the sitemap index at the production domain. The domain
 * comes from `site` in astro.config.mjs (never hard-coded here). The styleguide is not mentioned: it only
 * exists in preview builds (noindex, never in the sitemap), and production must not reveal its path.
 */
export const GET: APIRoute = ({ site }) => {
  const sitemap = new URL('sitemap-index.xml', site).href;
  const body = ['User-agent: *', 'Allow: /', '', `Sitemap: ${sitemap}`, ''].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
