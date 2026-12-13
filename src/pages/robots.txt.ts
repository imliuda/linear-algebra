import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const base = site ?? new URL('http://localhost:4321');
  const sitemap = new URL('sitemap-index.xml', base).href;
  return new Response(
    `User-agent: *\nAllow: /\nDisallow: /legacy/original.html\nDisallow: /search/\n\nSitemap: ${sitemap}\n`,
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } },
  );
};
