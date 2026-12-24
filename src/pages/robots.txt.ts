import type { APIRoute } from 'astro';

// 全站允许抓取；不想被收录的页面用 noindex（见 src/layouts/Base.astro），不在这里屏蔽。
export const GET: APIRoute = ({ site }) =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${new URL('/sitemap.xml', site).href}\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
