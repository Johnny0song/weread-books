// 构建完成后生成 dist/sitemap.xml：扫一遍生成出来的页面，没带 noindex 的都列进去。
// 所以一个页面要不要被收录，只看它自己带不带 noindex（src/layouts/Base.astro 的 noindex 属性），sitemap 不用手动维护。
// 接在 astro.config.mjs 的 integrations 里，每次 astro build 都会跑；pnpm dev 时没有 sitemap。
import { readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

/** @param {string} dir @returns {string[]} */
function htmlFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

/** 不该进 sitemap 的页面：带 noindex 的，以及只做跳转的。 @param {string} html */
function hidden(html) {
  const metas = html.match(/<meta\b[^>]*>/gi) ?? [];
  return metas.some((m) => (/name=["']?(?:robots|googlebot)/i.test(m) && /noindex/i.test(m)) || /http-equiv=["']?refresh/i.test(m));
}

/** @returns {import('astro').AstroIntegration} */
export default function sitemap() {
  /** @type {URL | undefined} */
  let site;
  return {
    name: 'weread-sitemap',
    hooks: {
      'astro:config:done': ({ config }) => {
        if (!config.site) throw new Error('astro.config.mjs 里没有写 site，生成不了 sitemap');
        site = new URL(config.site);
      },
      'astro:build:done': ({ dir, logger }) => {
        const dist = fileURLToPath(dir);
        const urls = htmlFiles(dist)
          .filter((file) => !file.endsWith(`${sep}404.html`) && !hidden(readFileSync(file, 'utf8')))
          // dist/a/b/index.html 对应 /a/b/，dist/x.html 对应 /x
          .map((file) => '/' + relative(dist, file).split(sep).join('/').replace(/(^|\/)index\.html$/, '$1').replace(/\.html$/, ''))
          .sort()
          .map((path) => new URL(path, site).href);
        if (!urls.length) throw new Error('没有一个可以收录的页面，sitemap 会是空的：检查是不是所有页面都带了 noindex');
        const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls
          .map((u) => `  <url><loc>${u}</loc></url>`)
          .join('\n')}\n</urlset>\n`;
        writeFileSync(join(dist, 'sitemap.xml'), body);
        logger.info(`sitemap.xml 列了 ${urls.length} 个页面`);
      },
    },
  };
}
