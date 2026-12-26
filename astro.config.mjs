import { defineConfig } from 'astro/config';
import sitemap from './scripts/sitemap-integration.mjs';

export default defineConfig({
  // 正式网址。放在 pages.dev 而不是 vercel.app：后者在国内打不开（2026-12-26 实测）
  site: 'https://weread-books.pages.dev',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // 构建完成后按生成的页面写 dist/sitemap.xml，带 noindex 的页面不列
  integrations: [sitemap()],
  // 小脚本也输出成单独的文件，不内联进页面：CSP 不给脚本开 unsafe-inline（见 scripts/build-csp.ts）
  vite: { build: { assetsInlineLimit: 0 } },
});
