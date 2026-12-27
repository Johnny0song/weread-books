# weread-books

个人读书站，站名「从头读起」（改名只改 `src/lib/site.ts`）：把感兴趣的阅读内容整理成可以从头读到尾的专题。线上地址：<https://weread-books.pages.dev>

| 专题 | 路径 | 内容 |
|---|---|---|
| 中国历史脉络 | `/china-history/` | 先秦到清亡（1912），按时间轴读：每个时期的脉络、改变历史走向的事件、关键人物 |

中国历史的内容由 AI 依据正史起草，**每个事件和人物都附出处**（书名·篇名），史料有分歧处标「存疑」。写作规则见 [CONTENT.md](CONTENT.md)，配色和版式见 [DESIGN.md](DESIGN.md)。

## 技术组成

| 部分 | 用的什么 |
|---|---|
| 框架 | Astro 静态站，无后端、无数据库 |
| 内容 | `src/content/<专题>/` 下的 Markdown；中国历史分 `periods/` 时期、`events/` 事件、`people/` 人物 |
| 校验 | `src/content.config.ts`（逐条字段校验）+ `scripts/check-content.ts`（条目之间的关系） |
| 托管 | Cloudflare Pages，`pnpm run deploy` 发布 |

## 本地运行

需要 Node.js 22.12 以上和 pnpm 10。

```bash
pnpm install
```

```bash
pnpm dev
```

打开 <http://localhost:4321>。

| 命令 | 作用 |
|---|---|
| `pnpm dev` | 本地预览，改内容即时刷新 |
| `pnpm design` | 改完 DESIGN.md 的配色后运行，重新生成样式变量和主题清单 |
| `pnpm coords` | 核对地点坐标与维基数据是否一致；`pnpm coords --write` 为新地点填坐标（需联网） |
| `pnpm basemap` | 从 Natural Earth 原始文件重新生成底图 `src/data/basemap.json`（一般不需要运行） |
| `pnpm check` | 设计检查（对比度、生成文件是否过期）+ 类型检查 + 内容检查（缺出处、年份不在所属时期内、引用了不存在的人物或地点、坐标超出底图、时期之间有空档等） |
| `pnpm build` | 先跑 `pnpm check`，通过后生成 `dist/`（连同 `robots.txt` 和 `sitemap.xml`），最后检查 `_headers` 里的安全头和 `dist/` 对不对得上 |
| `pnpm preview` | 按 Cloudflare Pages 的方式在本机打开 `dist/`，响应头、跳转、404 都和线上一样 |
| `pnpm run deploy` | 构建、检查、发布到 Cloudflare Pages，再对线上探测一遍 |
| `pnpm csp` | 改了 `src/layouts/Base.astro` 里那段内联的主题脚本后运行（要先 `pnpm exec astro build`），重新生成 `public/_headers` |

## 新增一个专题

1. 在 `src/lib/topics.ts` 加一项（名称、路径、简介）。
2. 内容放 `src/content/<专题 id>/`，在 `src/content.config.ts` 里为它定义集合。
3. 页面放 `src/pages/<专题 id>/`，布局用 `src/layouts/Base.astro` 并传入 `topic`。
4. 在首页 `src/pages/index.astro` 的书架里加上它。

## 部署

放在 Cloudflare Pages，项目名 `weread-books`。**推送到 `main` 不会自动发布**，要运行：

```bash
pnpm run deploy
```

- 2026-12-26 从 Vercel 搬过来：`*.vercel.app` 在国内打不开，`*.pages.dev` 大多打得开。
- 旧网址 <https://weread-books.vercel.app> 只做跳转，规则在 `vercel.json`。Vercel 仍连着本仓库，推送到 `main` 时更新的只是这条跳转。
- 旧链接 `/period/<id>/` 会永久跳转到 `/china-history/period/<id>/`，规则在 `public/_redirects`。
- 换网址时要一起改：`astro.config.mjs` 的 `site`、`package.json` 的 `--project-name`、`vercel.json` 的跳转目标。漏了 `scripts/deploy-check.sh` 会拦下。

安全头（CSP、禁止被别的网站嵌入等）写在 `public/_headers` 里，由 `scripts/build-csp.ts` 生成，不要手改：

- 脚本只放行本站的文件，外加那段"首次绘制前套用主题"的内联脚本（按 sha256 放行）。这段脚本一改哈希就变，`pnpm build` 会报错并提示运行 `pnpm csp`；发布前会先构建，所以不会带着错的安全头上线。
- 样式只放行 `style` 属性，不放行 `<style>` 块（`style-src 'unsafe-inline'` 加 `style-src-elem 'self'`）。这是有意的例外，只为地图点位（`src/components/PlaceMap.astro`）：点的位置按每个地点的数据算出来，只能写在 `style` 属性里，属性没法按哈希放行。其余几处写死在 `style` 里的间距、字号改成 class 也收不紧这一条，所以没动；新写的页面不要再往 `style` 属性里加东西。
- 新增脚本写在 `.astro` 组件的 `<script>` 里就行，构建时会输出成单独的文件；不要写内联事件（`onclick="..."`），会被拦。

## 目录

```
src/content.config.ts          内容字段定义
src/content/china-history/     中国历史：时期、事件、人物、地点（Markdown）
src/pages/index.astro          书架首页
src/pages/china-history/       中国历史：时间轴首页、时期页
src/pages/robots.txt.ts        robots.txt：全站允许抓取
scripts/sitemap-integration.mjs  构建完成后生成 sitemap.xml：没带 noindex 的页面都列进去；没写完的时期页带 noindex，所以不列
src/lib/topics.ts              专题清单
src/layouts/ src/styles/ src/lib/   布局、样式、年份格式化
scripts/check-content.ts       内容一致性检查
CONTENT.md                     中国历史的写作规范
DESIGN.md                      设计规范：配色、字体、版式（文件头是唯一取值来源）
scripts/build-design.ts        从 DESIGN.md 生成样式变量并检查对比度
src/lib/map.ts src/components/ 地图：投影、总图和局部图、地点弹窗
src/data/basemap.json          底图（Natural Earth 1:50m，公有领域；今日的海岸线、河流、湖泊）
scripts/build-basemap.ts       生成底图；原始文件放 data/natural-earth/，不进仓库
scripts/fetch-coords.ts        从维基数据（CC0）拉取和核对地点坐标
public/_headers                安全头和缓存（生成的，不要手改）
public/_redirects              旧链接跳转
src/pages/404.astro            找不到网页时显示的页面
vercel.json                    旧网址 vercel.app 跳到现在的网址
scripts/build-csp.ts           生成并检查 public/_headers
scripts/deploy-check.sh        发布前检查
```
