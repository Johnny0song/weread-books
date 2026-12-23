import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://weread-books.vercel.app',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
  // 小脚本也输出成单独的文件，不内联进页面：CSP 不给脚本开 unsafe-inline（见 scripts/build-csp.ts）
  vite: { build: { assetsInlineLimit: 0 } },
});
