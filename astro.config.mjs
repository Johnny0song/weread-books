import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://china-history-xi.vercel.app',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
