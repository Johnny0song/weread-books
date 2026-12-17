// 构建时把底图和地点投影成 SVG 坐标。页面上不加载任何地图库，也不请求地图瓦片。
// 投影：等积圆锥投影，中央经线东经 105°，标准纬线 25° 和 47°（中国地图常用的参数）。
import { geoConicEqualArea, geoPath } from 'd3-geo';
import basemap from '../data/basemap.json';

export const WIDTH = 1000; // 整张底图的投影宽度（SVG 用户坐标）
export const ASPECT = 3 / 2; // 每张小图的宽高比
// 按最窄的情况（手机上图宽约 360px、地名 11px）估算地名是否重叠：屏幕更宽时图按比例放大，
// 字号最多只到 13px，间距增长得比字快，所以窄屏不重叠，宽屏也不会重叠。
const LABEL_PX = 11;
const RENDER_PX = 360;

const { west, east, south, north } = basemap.bounds;
const outline = {
  type: 'Polygon' as const,
  // d3-geo 按球面理解多边形，外环要顺时针，否则会被当成「除这块以外的整个地球」
  coordinates: [[[west, south], [west, north], [east, north], [east, south], [west, south]]],
};
const projection = geoConicEqualArea().parallels([25, 47]).rotate([-105, 0]).fitWidth(WIDTH, outline);
const path = geoPath(projection).digits(1);

export const basemapPaths = {
  land: path(basemap.land as any) ?? '',
  lakes: path(basemap.lakes as any) ?? '',
  rivers: path(basemap.rivers as any) ?? '',
};

export type Precision = 'site' | 'county' | 'area';
export type MapPlace = { id: string; name: string; lat: number; lng: number; precision: Precision; capital: boolean };
export type Box = { x: number; y: number; w: number; h: number };
export type Marker = MapPlace & { left: number; top: number; label: 'right' | 'left' | 'none'; focus: boolean };

export const project = (p: { lng: number; lat: number }) => projection([p.lng, p.lat]) as [number, number];

// 把一个矩形扩成固定宽高比，并保证不小于给定的最小宽度
function fit(x0: number, y0: number, x1: number, y1: number, minW: number): Box {
  let w = Math.max(x1 - x0, minW);
  let h = Math.max(y1 - y0, w / ASPECT);
  w = Math.max(w, h * ASPECT);
  h = w / ASPECT;
  const cx = (x0 + x1) / 2;
  const cy = (y0 + y1) / 2;
  return { x: cx - w / 2, y: cy - h / 2, w, h };
}

// 总图：框住本页所有地点，四周留白。地点集中在中原时会挤在一起，细节看各地点的局部图。
export function overviewBox(places: MapPlace[]): Box {
  const pts = places.map(project);
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];
  const pad = Math.max(x1 - x0, y1 - y0) * 0.08 + 25;
  return fit(x0 - pad, y0 - pad, x1 + pad, y1 + pad, 160);
}

// 局部图：以某地为中心，左右各约 span/2 个经度；区域类地点看得更大一些
export function focusBox(place: MapPlace): Box {
  const span = place.precision === 'area' ? 24 : 7;
  const [x, y] = project(place);
  const a = project({ lng: place.lng - span / 2, lat: place.lat });
  const b = project({ lng: place.lng + span / 2, lat: place.lat });
  const w = Math.hypot(b[0] - a[0], b[1] - a[1]);
  return fit(x - w / 2, y - w / ASPECT / 2, x + w / 2, y + w / ASPECT / 2, w);
}

// 计算每个地点在图上的位置（百分比），并贪心地放置地名：先右后左，放不下就只画点
export function markers(places: MapPlace[], box: Box, focusId?: string): Marker[] {
  const scale = RENDER_PX / box.w; // 用户坐标 → 像素
  const inside = places
    .map((p) => ({ p, xy: project(p) }))
    .filter(({ xy: [x, y] }) => x >= box.x && x <= box.x + box.w && y >= box.y && y <= box.y + box.h);
  const rank = (p: MapPlace) => (p.id === focusId ? 0 : p.capital ? 1 : p.precision === 'area' ? 3 : 2);
  inside.sort((a, b) => rank(a.p) - rank(b.p));
  const toPx = ([x, y]: [number, number]) => [(x - box.x) * scale, (y - box.y) * scale];
  // 先占住所有点的位置，再放地名，避免地名压住别的点
  const taken: [number, number, number, number][] = inside.map(({ xy }) => {
    const [px, py] = toPx(xy);
    return [px - 4, py - 4, px + 4, py + 4];
  });
  const hit = (r: [number, number, number, number], self: number) =>
    taken.some((t, i) => i !== self && r[0] < t[2] && r[2] > t[0] && r[1] < t[3] && r[3] > t[1]);
  return inside.map(({ p, xy }, idx) => {
    const [x, y] = xy;
    const [px, py] = toPx(xy);
    const tw = p.name.length * LABEL_PX + 8; // 字宽加左右内边距
    const right: [number, number, number, number] = [px + 8, py - 8, px + 10 + tw, py + 8];
    const left: [number, number, number, number] = [px - 10 - tw, py - 8, px - 8, py + 8];
    let label: Marker['label'] = 'none';
    if (right[2] <= RENDER_PX && !hit(right, idx)) {
      label = 'right';
      taken.push(right);
    } else if (left[0] >= 0 && !hit(left, idx)) {
      label = 'left';
      taken.push(left);
    }
    return {
      ...p,
      left: ((x - box.x) / box.w) * 100,
      top: ((y - box.y) / box.h) * 100,
      label,
      focus: p.id === focusId,
    };
  });
}

export const viewBox = (b: Box) => [b.x, b.y, b.w, b.h].map((n) => n.toFixed(1)).join(' ');

export const precisionLabel: Record<Precision, string> = {
  site: '遗址或地点明确',
  county: '只能确定到今某县市一带',
  area: '大片区域，图上位置只是示意',
};
