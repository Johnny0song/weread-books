// 从 DESIGN.md 文件头生成样式变量和主题清单，并检查颜色对比度。
//   tsx scripts/build-design.ts          重新生成 src/styles/tokens.gen.css 和 src/lib/themes.gen.ts
//   tsx scripts/build-design.ts --check  只检查：对比度不达标或生成文件过期就以非零状态退出
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { parse } from 'yaml';

type Palette = Record<string, string>;
type Theme = { name: string; source: string; light: Palette; dark: Palette };
type Design = {
  themes: Record<string, Theme>;
  font: Record<string, string>;
  type: Record<string, string | number>;
  checks: [string, string, number][];
};

const root = new URL('..', import.meta.url).pathname;
const cssFile = `${root}src/styles/tokens.gen.css`;
const tsFile = `${root}src/lib/themes.gen.ts`;
const raw = readFileSync(`${root}DESIGN.md`, 'utf8');
const fm = raw.match(/^---\n([\s\S]*?)\n---/);
if (!fm) throw new Error('DESIGN.md 缺少 YAML 文件头');
const design = parse(fm[1]) as Design;
const themeIds = Object.keys(design.themes);
const defaultId = themeIds[0];

// WCAG 2 相对亮度与对比度
function luminance(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
const contrast = (a: string, b: string) => {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};

const errors: string[] = [];
const report: string[] = [];
const roles = Object.keys(design.themes[defaultId].light).sort().join();
for (const id of themeIds) {
  for (const mode of ['light', 'dark'] as const) {
    const p = design.themes[id][mode];
    const label = `${id}/${mode}`;
    if (!p) { errors.push(`${label} 未定义`); continue; }
    if (Object.keys(p).sort().join() !== roles) errors.push(`${label} 的颜色角色和 ${defaultId}/light 不一致`);
    for (const [k, v] of Object.entries(p))
      if (!/^#[0-9A-Fa-f]{6}$/.test(v)) errors.push(`${label}.${k} 不是 6 位十六进制色值：${v}`);
    for (const [fg, bg, min] of design.checks) {
      if (!p[fg] || !p[bg]) { errors.push(`${label}: checks 里的 ${fg} 或 ${bg} 未定义`); continue; }
      const r = contrast(p[fg], p[bg]);
      report.push(`${label.padEnd(13)} ${fg.padEnd(11)} / ${bg.padEnd(11)} ${r.toFixed(2).padStart(5)} (≥${min})`);
      if (r < min) errors.push(`${label}: ${fg} 在 ${bg} 上对比度 ${r.toFixed(2)}，低于 ${min}`);
    }
  }
}

// 明暗有三种状态：data-mode 不设（跟随系统）、"light"（固定浅色）、"dark"（固定深色）。
// 选择器优先级：默认主题挂在 :root 上，其余主题用 :root[data-theme=…]（更具体）；
// 暗色规则再多一个属性条件，比同主题的亮色规则更具体。这样「主题 × 明暗设置 × 系统明暗」
// 的每种组合都落到正确的值上，没有脚本时（两个属性都没有）退回默认主题、跟随系统。
const vars = (p: Palette, indent: string) =>
  Object.entries(p).map(([k, v]) => `${indent}--${k}: ${v};`).join('\n');
const blocks = themeIds.map((id) => {
  const t = design.themes[id];
  const both = (suffix: string) =>
    (id === defaultId ? [`:root${suffix}`, `:root[data-theme="${id}"]${suffix}`] : [`:root[data-theme="${id}"]${suffix}`]).join(', ');
  return `/* ${t.name}：${t.source} */
${both('')} {
${vars(t.light, '  ')}
}
${both('[data-mode="dark"]')} {
${vars(t.dark, '  ')}
}
@media (prefers-color-scheme: dark) {
  ${both(':not([data-mode="light"])')} {
${vars(t.dark, '    ')}
  }
}`;
});
const css = `/* 由 scripts/build-design.ts 从 DESIGN.md 生成，不要手改。改配色请改 DESIGN.md 后运行 pnpm design。 */
:root {
  color-scheme: light dark;
${Object.entries(design.font).map(([k, v]) => `  --font-${k}: ${v};`).join('\n')}
${Object.entries(design.type).map(([k, v]) => `  --${k}: ${v};`).join('\n')}
}

:root[data-mode="light"] { color-scheme: light; }
:root[data-mode="dark"] { color-scheme: dark; }

${blocks.join('\n\n')}
`;

const list = themeIds.map((id) => {
  const t = design.themes[id];
  return { id, name: t.name, source: t.source, swatch: {
      light: { bg: t.light.bg, ink: t.light.ink, accent: t.light.accent },
      dark: { bg: t.dark.bg, ink: t.dark.ink, accent: t.dark.accent },
    },
  };
});
const ts = `// 由 scripts/build-design.ts 从 DESIGN.md 生成，不要手改。
export const defaultTheme = ${JSON.stringify(defaultId)};
export const themes = ${JSON.stringify(list, null, 2)} as const;
`;

if (process.argv.includes('--check')) {
  for (const [file, content] of [[cssFile, css], [tsFile, ts]] as const)
    if (!existsSync(file) || readFileSync(file, 'utf8') !== content)
      errors.push(`${file.replace(root, '')} 和 DESIGN.md 不一致，请运行 pnpm design`);
} else {
  writeFileSync(cssFile, css);
  writeFileSync(tsFile, ts);
}

if (errors.length) {
  console.error(`设计检查未通过：\n${errors.map((e) => `  - ${e}`).join('\n')}`);
  process.exit(1);
}
const min = (role: string) =>
  Math.min(...themeIds.flatMap((id) => (['light', 'dark'] as const).map((m) => contrast(design.themes[id][m][role], design.themes[id][m].bg))));
console.log(
  `设计检查通过：${themeIds.length} 套主题 × 亮暗 = ${themeIds.length * 2} 组配色，${report.length} 项对比度全部达标` +
    `（正文最低 ${min('ink').toFixed(1)}，次要文字最低 ${min('ink-muted').toFixed(1)}）`,
);
