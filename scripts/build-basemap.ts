// 从 Natural Earth 1:50m（公有领域，naturalearthdata.com）生成地图底图：陆地、河流、湖泊。
// 原始文件放在 data/natural-earth/（不进仓库），来源 github.com/nvkelso/natural-earth-vector 的 geojson/ 目录：
//   ne_50m_land.geojson、ne_50m_rivers_lake_centerlines.geojson、ne_50m_lakes.geojson
// 运行 pnpm basemap，裁剪到下面的范围并简化，输出 src/data/basemap.json（进仓库，构建时用）。
// 注意：这是今日的海岸线和河道，古今有变化（如黄河下游多次改道），图注里要说明。
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';

export const BOUNDS = { west: 45, east: 145, south: 15, north: 55 };
const TOLERANCE = 0.04; // 简化容差（度），约 4 公里，全国尺度的地图看不出差别
const root = new URL('..', import.meta.url).pathname;

type Pt = [number, number];
const read = (name: string) => JSON.parse(readFileSync(`${root}data/natural-earth/${name}.geojson`, 'utf8'));

// Douglas–Peucker 简化
function simplify(pts: Pt[], tol: number): Pt[] {
  if (pts.length < 3) return pts;
  const keep = new Uint8Array(pts.length);
  keep[0] = keep[pts.length - 1] = 1;
  const stack: [number, number][] = [[0, pts.length - 1]];
  while (stack.length) {
    const [a, b] = stack.pop()!;
    const [x1, y1] = pts[a];
    const [x2, y2] = pts[b];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    let max = 0;
    let idx = -1;
    for (let i = a + 1; i < b; i++) {
      // 闭合环的首尾是同一点，这时改用到该点的距离
      const d = len
        ? Math.abs(dy * pts[i][0] - dx * pts[i][1] + x2 * y1 - y2 * x1) / len
        : Math.hypot(pts[i][0] - x1, pts[i][1] - y1);
      if (d > max) [max, idx] = [d, i];
    }
    if (max > tol && idx > 0) {
      keep[idx] = 1;
      stack.push([a, idx], [idx, b]);
    }
  }
  return pts.filter((_, i) => keep[i]);
}

// Sutherland–Hodgman：把多边形的一个环裁剪到矩形范围内
function clipRing(ring: Pt[]): Pt[] {
  const { west, east, south, north } = BOUNDS;
  const edges: [(p: Pt) => boolean, (a: Pt, b: Pt) => Pt][] = [
    [(p) => p[0] >= west, (a, b) => [west, a[1] + ((b[1] - a[1]) * (west - a[0])) / (b[0] - a[0])]],
    [(p) => p[0] <= east, (a, b) => [east, a[1] + ((b[1] - a[1]) * (east - a[0])) / (b[0] - a[0])]],
    [(p) => p[1] >= south, (a, b) => [a[0] + ((b[0] - a[0]) * (south - a[1])) / (b[1] - a[1]), south]],
    [(p) => p[1] <= north, (a, b) => [a[0] + ((b[0] - a[0]) * (north - a[1])) / (b[1] - a[1]), north]],
  ];
  let out = ring;
  for (const [inside, cross] of edges) {
    const input = out;
    out = [];
    for (let i = 0; i < input.length; i++) {
      const cur = input[i];
      const prev = input[(i + input.length - 1) % input.length];
      if (inside(cur)) {
        if (!inside(prev)) out.push(cross(prev, cur));
        out.push(cur);
      } else if (inside(prev)) out.push(cross(prev, cur));
    }
    if (!out.length) break;
  }
  return out;
}

// 线：只保留落在范围内的连续段（两端各多留一个点，避免在边界处断开）
function clipLine(line: Pt[]): Pt[][] {
  const { west, east, south, north } = BOUNDS;
  const inBox = (p: Pt) => p[0] >= west && p[0] <= east && p[1] >= south && p[1] <= north;
  const parts: Pt[][] = [];
  let cur: Pt[] = [];
  line.forEach((p, i) => {
    if (inBox(p)) {
      if (!cur.length && i > 0) cur.push(line[i - 1]);
      cur.push(p);
    } else if (cur.length) {
      cur.push(p);
      parts.push(cur);
      cur = [];
    }
  });
  if (cur.length) parts.push(cur);
  return parts;
}

const round = (pts: Pt[]): Pt[] => {
  const out: Pt[] = [];
  for (const [x, y] of pts) {
    const p: Pt = [Math.round(x * 100) / 100, Math.round(y * 100) / 100];
    const last = out.at(-1);
    if (!last || last[0] !== p[0] || last[1] !== p[1]) out.push(p);
  }
  return out;
};

function polygons(fc: any): Pt[][][] {
  const out: Pt[][][] = [];
  for (const f of fc.features) {
    const g = f.geometry;
    if (!g) continue;
    const polys: Pt[][][] = g.type === 'Polygon' ? [g.coordinates] : g.type === 'MultiPolygon' ? g.coordinates : [];
    for (const poly of polys) {
      const rings = poly
        .map((r) => round(simplify(clipRing(r), TOLERANCE)))
        .filter((r) => r.length >= 4);
      if (rings.length) out.push(rings);
    }
  }
  return out;
}

function lines(fc: any): Pt[][] {
  const out: Pt[][] = [];
  for (const f of fc.features) {
    const g = f.geometry;
    if (!g) continue;
    const ls: Pt[][] = g.type === 'LineString' ? [g.coordinates] : g.type === 'MultiLineString' ? g.coordinates : [];
    for (const l of ls) for (const part of clipLine(l)) {
      const r = round(simplify(part, TOLERANCE / 2));
      if (r.length >= 2) out.push(r);
    }
  }
  return out;
}

const land = polygons(read('ne_50m_land'));
const lakes = polygons(read('ne_50m_lakes'));
const rivers = lines(read('ne_50m_rivers_lake_centerlines'));

const result = {
  source: 'Natural Earth 1:50m（公有领域）：ne_50m_land、ne_50m_lakes、ne_50m_rivers_lake_centerlines',
  bounds: BOUNDS,
  land: { type: 'MultiPolygon', coordinates: land },
  lakes: { type: 'MultiPolygon', coordinates: lakes },
  rivers: { type: 'MultiLineString', coordinates: rivers },
};
mkdirSync(`${root}src/data`, { recursive: true });
const json = JSON.stringify(result);
writeFileSync(`${root}src/data/basemap.json`, json);
console.log(
  `底图已生成：陆地 ${land.length} 块，湖泊 ${lakes.length} 个，河流 ${rivers.length} 段，${(json.length / 1024).toFixed(0)}KB`,
);
