#!/bin/sh
# 发布前检查（pnpm run deploy 会在构建之后跑它，不通过就不发布）
set -e
cd "$(dirname "$0")/.."
fail() { echo "拒绝发布：$1"; exit 1; }
PROJECT=$(sed -n 's/.*--project-name \([a-z0-9-]*\).*/\1/p' package.json)
SITE_URL=$(sed -n "s/^  site: '\(.*\)',/\1/p" astro.config.mjs)
[ "$SITE_URL" = "https://$PROJECT.pages.dev" ] || fail "astro.config.mjs 的 site（$SITE_URL）和 --project-name（$PROJECT）对不上；换成自有域名后把这一行检查改掉"
[ -f dist/404.html ] || fail "dist/ 里没有 404.html，写错的网址会全部显示成首页"
[ -s dist/_redirects ] || fail "dist/ 里没有 _redirects，旧链接 /period/ 会打不开"
grep -q "Sitemap: $SITE_URL/" dist/robots.txt || fail "robots.txt 里的网址不是 $SITE_URL"
grep -q "<loc>$SITE_URL/" dist/sitemap.xml || fail "sitemap.xml 里的网址不是 $SITE_URL"
# 旧网址要跳到现在这个网址，换网址时一起改。source 用 /(.*)：写成 /:path* 时首页和斜杠结尾的网址都不跳，直接 404
grep -qF "\"$SITE_URL/\$1\"" vercel.json || fail "vercel.json 里旧网址的跳转目标不是 $SITE_URL"
HIDDEN=$(find dist -name '.*' -not -name '.well-known' | tr '\n' ' ')
[ -z "$HIDDEN" ] || fail "dist/ 里有隐藏文件，发布后会被公开：$HIDDEN"
echo "检查通过：$SITE_URL"
