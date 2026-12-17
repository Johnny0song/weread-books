// 内容一致性检查：Astro 的 schema 只能逐条校验字段，这里检查条目之间的关系。
// 任何一条不通过就以非零状态退出，pnpm build 随之失败。
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';

type Entry = { id: string; file: string; data: Record<string, any>; body: string };

const root = new URL('../src/content/china-history/', import.meta.url).pathname;
const errors: string[] = [];
const err = (file: string, msg: string) => errors.push(`${file}: ${msg}`);

function load(dir: string): Entry[] {
  return readdirSync(join(root, dir))
    .filter((f) => f.endsWith('.md'))
    .map((f) => {
      const file = `src/content/china-history/${dir}/${f}`;
      const raw = readFileSync(join(root, dir, f), 'utf8');
      const m = raw.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
      if (!m) {
        err(file, '缺少 frontmatter');
        return { id: f.slice(0, -3), file, data: {}, body: raw };
      }
      return { id: f.slice(0, -3), file, data: parse(m[1]) ?? {}, body: m[2] };
    });
}

const periods = load('periods');
const events = load('events');
const people = load('people');
const places = load('places');

const fmt = (y: number) => (y < 0 ? `前${-y}` : `${y}`);
// 两个年份之间是否相邻（跳过不存在的公元 0 年）
const next = (y: number) => (y === -1 ? 1 : y + 1);

for (const e of [...periods, ...events, ...people, ...places]) {
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(e.id)) err(e.file, '文件名只能用小写拼音、数字和连字符');
}

// 时期：按 order 排序后起始年份递增，首尾相接不留空档（交接年份允许重叠，如东汉 220 与三国 220）
const byOrder = [...periods].sort((a, b) => a.data.order - b.data.order);
const orders = new Set<number>();
byOrder.forEach((p, i) => {
  if (orders.has(p.data.order)) err(p.file, `order ${p.data.order} 重复`);
  orders.add(p.data.order);
  if (p.data.start > p.data.end) err(p.file, '起始年份晚于结束年份');
  const prev = byOrder[i - 1];
  if (!prev) return;
  if (p.data.start < prev.data.start) err(p.file, `按 order 排在 ${prev.id} 之后，起始年份却更早`);
  if (p.data.start > next(prev.data.end))
    err(p.file, `与上一时期 ${prev.id}（止于 ${fmt(prev.data.end)}）之间有空档，本时期始于 ${fmt(p.data.start)}`);
});
if (byOrder.at(-1)?.data.end !== 1912) err('src/content/china-history/periods', '最后一个时期应止于 1912 年（清亡）');

const periodMap = new Map(periods.map((p) => [p.id, p]));
const personIds = new Set(people.map((p) => p.id));

for (const ev of events) {
  const { data: d } = ev;
  const p = periodMap.get(d.period);
  if (!p) err(ev.file, `period "${d.period}" 不存在`);
  else if (d.year < p.data.start || d.year > p.data.end)
    err(ev.file, `年份 ${fmt(d.year)} 不在所属时期 ${p.id}（${fmt(p.data.start)}–${fmt(p.data.end)}）范围内`);
  for (const pid of d.people ?? []) if (!personIds.has(pid)) err(ev.file, `引用的人物 "${pid}" 不存在`);
  for (const h of ['### 经过', '### 为什么重要', '### 影响'])
    if (!ev.body.includes(h)) err(ev.file, `正文缺少「${h.slice(4)}」小节`);
}

for (const pe of people) {
  const { data: d } = pe;
  if (!periodMap.has(d.period)) err(pe.file, `period "${d.period}" 不存在`);
  if (d.born !== undefined && d.died !== undefined && d.born > d.died) err(pe.file, '出生年份晚于去世年份');
}

// 标为已完成的时期必须真的有内容
for (const p of periods) {
  if (!p.data.ready) continue;
  const text = p.body.replace(/\s/g, '');
  if (text.length < 400) err(p.file, `ready: true 但脉络正文只有 ${text.length} 字，至少 400 字`);
  if (!events.some((e) => e.data.period === p.id)) err(p.file, 'ready: true 但没有任何事件');
  if (!people.some((e) => e.data.period === p.id)) err(p.file, 'ready: true 但没有任何人物');
}

// 地点：正文里的 [地名](#place-xxx) 必须指向存在的地点文件；坐标要落在底图范围内
const placeMap = new Map(places.map((p) => [p.id, p]));
const basemap = JSON.parse(readFileSync(new URL('../src/data/basemap.json', import.meta.url), 'utf8'));
const { west, east, south, north } = basemap.bounds;
const linked = new Set<string>();
for (const e of [...periods, ...events, ...people]) {
  for (const m of e.body.matchAll(/\]\(#place-([^)\s]+)\)/g)) {
    linked.add(m[1]);
    if (!placeMap.has(m[1])) err(e.file, `链接的地点 "${m[1]}" 不存在（应有 places/${m[1]}.md）`);
  }
}
const warnings: string[] = [];
for (const pl of places) {
  const { lat, lng, capitalOf = [], precision } = pl.data;
  if (!(lat >= south && lat <= north && lng >= west && lng <= east))
    err(pl.file, `坐标 ${lat}, ${lng} 不在底图范围内（东经 ${west}–${east}°，北纬 ${south}–${north}°），或还没运行 pnpm coords --write`);
  for (const pid of capitalOf) if (!periodMap.has(pid)) err(pl.file, `capitalOf 里的时期 "${pid}" 不存在`);
  if (precision === 'area' && /遗址/.test(pl.data.today ?? '')) err(pl.file, 'precision 是 area，今地却写成遗址，二者矛盾');
  if (!linked.has(pl.id) && !capitalOf.length) warnings.push(`${pl.file}: 没有被任何正文链接，也不是都城`);
}
if (warnings.length) console.warn(`提醒（不影响构建）：\n${warnings.map((w) => `  - ${w}`).join('\n')}`);

if (errors.length) {
  console.error(`内容检查未通过（${errors.length} 处）：\n` + errors.map((e) => `  - ${e}`).join('\n'));
  process.exit(1);
}
console.log(
  `内容检查通过：${periods.length} 个时期，${events.length} 个事件，${people.length} 个人物，${places.length} 个地点（正文链接到 ${linked.size} 个）`,
);
