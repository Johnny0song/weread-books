import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://weread-books.vercel.app',
  trailingSlash: 'ignore',
  build: { format: 'directory' },
});
