// 生成并检查 public/_headers（Cloudflare Pages 按它给每个网页加响应头：CSP 等安全头和缓存）。要先有 dist/，所以排在 astro build 之后。
//   tsx scripts/build-csp.ts          按 dist/ 里的内联脚本重新写 public/_headers
//   tsx scripts/build-csp.ts --check  只检查：dist/_headers 和 dist/ 里的页面对不上就以非零状态退出（pnpm build 的最后一步）
//
// CSP 不给脚本开 unsafe-inline。页面里唯一要内联的脚本是 Base.astro 里那段"首次绘制前套用主题"，
// 它靠 sha256 放行；这段脚本一改，哈希就变，不重新生成的话浏览器会拦掉它，所以 --check 不过就不让构建通过。
// 样式只放行 style 属性，不放行 <style> 块：地图点位（PlaceMap.astro）的位置按每个地点的数据算出来，只能写在 style 属性里，
// 而属性没法用哈希放行，所以 style-src 开了 unsafe-inline；再用 style-src-elem 'self' 把 <style> 块和样式表限制回本站文件。
// 不认 style-src-elem 的老浏览器只看 style-src，页面照常显示，只是少了这层限制。
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const root = new URL('..', import.meta.url).pathname;
const dist = join(root, 'dist');
const headersFile = join(root, 'public', '_headers');
/** 内联脚本的种类上限。超过说明有脚本带着每页不同的内容被内联了，应当改成外部文件 */
const MAX_INLINE = 3;

function htmlFiles(dir: string): string[] {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    return statSync(p).isDirectory() ? htmlFiles(p) : p.endsWith('.html') ? [p] : [];
  });
}

const inline = new Map<string, string>();
let pages = 0;
try {
  for (const file of htmlFiles(dist)) {
    pages++;
    for (const m of readFileSync(file, 'utf8').matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/g)) {
      if (/\bsrc=/.test(m[1]) || /application\/ld\+json/.test(m[1])) continue;
      inline.set(`'sha256-${createHash('sha256').update(m[2]).digest('base64')}'`, `${file.slice(dist.length)}：${m[2].trim().slice(0, 50)}…`);
    }
  }
} catch {
  // dist 不存在时 pages 为 0，下面统一报错
}
if (!pages) {
  console.error('dist/ 里没有页面，先跑 astro build');
  process.exit(1);
}
if (inline.size > MAX_INLINE) {
  console.error(`dist/ 里有 ${inline.size} 种内联脚本，超过 ${MAX_INLINE} 种。把带页面数据的脚本改成外部文件：\n` + [...inline.values()].map((v) => `  ${v}`).join('\n'));
  process.exit(1);
}

const csp = [
  "default-src 'self'",
  ["script-src 'self'", ...[...inline.keys()].sort()].join(' '),
  "style-src 'self' 'unsafe-inline'",
  "style-src-elem 'self'",
  "img-src 'self' data:",
  "frame-ancestors 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "object-src 'none'",
].join('; ');
const wanted = `# 由 scripts/build-csp.ts 生成，不要手改；改了内联脚本后运行 pnpm csp
/*
  Content-Security-Policy: ${csp}
  X-Content-Type-Options: nosniff
  Referrer-Policy: strict-origin-when-cross-origin
  X-Frame-Options: DENY
  Permissions-Policy: camera=(), microphone=(), geolocation=()
  Strict-Transport-Security: max-age=31536000

/_astro/*
  Cache-Control: public, max-age=31536000, immutable
`;

const read = (file: string) => {
  try {
    return readFileSync(file, 'utf8');
  } catch {
    return '';
  }
};

if (process.argv.includes('--check')) {
  // 查 dist/ 里那份：真正发布的是它
  if (read(join(dist, '_headers')) !== wanted) {
    console.error('_headers 和 dist/ 对不上（内联脚本变了，或安全头被手工改过）。运行 pnpm csp 重新生成，再 pnpm build，和代码一起提交。');
    process.exit(1);
  }
  console.log(`安全头检查通过：${pages} 个页面，${inline.size} 种内联脚本都已按哈希放行`);
} else {
  const upToDate = read(headersFile) === wanted;
  writeFileSync(headersFile, wanted);
  console.log(upToDate ? 'public/_headers 已是最新' : `已更新 public/_headers（${inline.size} 种内联脚本）`);
}
