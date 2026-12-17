# 中国历史脉络

个人阅读用的中国古代史网站：从先秦到清亡（1912），按时间轴读下去，每个时期先讲脉络，再看改变历史走向的事件和关键人物。

内容由 AI 依据正史起草，**每个事件和人物都附出处**（书名·篇名），史料有分歧处标「存疑」。写作规则见 [CONTENT.md](CONTENT.md)。

## 技术组成

| 部分 | 用的什么 |
|---|---|
| 框架 | Astro 静态站，无后端、无数据库 |
| 内容 | `src/content/` 下的 Markdown：`periods/` 时期、`events/` 事件、`people/` 人物 |
| 校验 | `src/content.config.ts`（逐条字段校验）+ `scripts/check-content.ts`（条目之间的关系） |
| 托管 | Vercel，Git 推送自动部署，用 `*.vercel.app` 域名 |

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
| `pnpm check` | 类型检查 + 内容检查（缺出处、年份不在所属时期内、引用了不存在的人物、时期之间有空档等） |
| `pnpm build` | 先跑 `pnpm check`，通过后生成 `dist/` |

## 部署到 Vercel（首次，一次性操作）

仓库：`Johnny0song/china-history`（私有）。

1. 登录 <https://vercel.com>（可以直接用 GitHub 账号登录），授权 Vercel 读取 `Johnny0song/china-history` 仓库。
2. 点 **Add New… → Project**，选 `china-history` 仓库，点 **Import**。
3. 在配置页：
   - **Project Name**：`china-history`（决定域名；`china-history.vercel.app` 已被别人占用，实际分配到的是 `china-history-xi.vercel.app`）
   - **Root Directory**：保持默认（仓库根目录）
   - **Framework Preset**：Astro（会自动识别）
   - Build / Install / Output 不用改：`vercel.json` 已经写好
4. 点 **Deploy**。

之后的规则：

- 推送到 `main`：发布到正式地址。
- 推送到其他分支：生成预览地址，默认需要登录 Vercel 才能看。

正式地址确定后，把 `astro.config.mjs` 里的 `site` 改成实际地址。

## 目录

```
src/content.config.ts   内容字段定义
src/content/            时期、事件、人物（Markdown）
src/pages/              首页时间轴、时期页
src/layouts/ src/styles/ src/lib/   布局、样式、年份格式化
scripts/check-content.ts  内容一致性检查
CONTENT.md              写作规范
vercel.json             Vercel 构建配置
```
