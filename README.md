# weread-books

个人读书站：把感兴趣的阅读内容整理成可以从头读到尾的专题。线上地址：<https://weread-books.vercel.app>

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
| 托管 | Vercel，推送到 `main` 自动部署 |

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
| `pnpm check` | 设计检查（对比度、生成文件是否过期）+ 类型检查 + 内容检查（缺出处、年份不在所属时期内、引用了不存在的人物、时期之间有空档等） |
| `pnpm build` | 先跑 `pnpm check`，通过后生成 `dist/` |

## 新增一个专题

1. 在 `src/lib/topics.ts` 加一项（名称、路径、简介）。
2. 内容放 `src/content/<专题 id>/`，在 `src/content.config.ts` 里为它定义集合。
3. 页面放 `src/pages/<专题 id>/`，布局用 `src/layouts/Base.astro` 并传入 `topic`。
4. 在首页 `src/pages/index.astro` 的书架里加上它。

## 部署

Vercel 项目连接本仓库 `Johnny0song/weread-books`，Root Directory 保持默认，构建设置写在 `vercel.json` 里。

- 推送到 `main`：发布到 <https://weread-books.vercel.app>。
- 推送到其他分支：生成预览地址，默认需要登录 Vercel 才能看。
- 旧链接 `/period/<id>/` 会永久跳转到 `/china-history/period/<id>/`。

## 目录

```
src/content.config.ts          内容字段定义
src/content/china-history/     中国历史：时期、事件、人物（Markdown）
src/pages/index.astro          书架首页
src/pages/china-history/       中国历史：时间轴首页、时期页
src/lib/topics.ts              专题清单
src/layouts/ src/styles/ src/lib/   布局、样式、年份格式化
scripts/check-content.ts       内容一致性检查
CONTENT.md                     中国历史的写作规范
DESIGN.md                      设计规范：配色、字体、版式（文件头是唯一取值来源）
scripts/build-design.ts        从 DESIGN.md 生成样式变量并检查对比度
vercel.json                    Vercel 构建配置和旧链接跳转
```
