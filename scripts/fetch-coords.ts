// 按地点文件里的 wikidata 字段，从维基数据（CC0）拉取今地坐标（P625）并核对。
//   tsx scripts/fetch-coords.ts          核对：文件里的坐标和维基数据相差超过 0.2° 就列出来
//   tsx scripts/fetch-coords.ts --write  把维基数据的坐标写回文件（新增地点时用）
// 需要联网，所以不放进构建；pnpm check 只检查坐标字段是否填了、是否在底图范围内。
import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const dir = new URL('../src/content/china-history/places/', import.meta.url).pathname;
const write = process.argv.includes('--write');
const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

async function coords(q: string): Promise<[number, number]> {
  const url = `https://www.wikidata.org/w/api.php?action=wbgetclaims&entity=${q}&property=P625&format=json`;
  for (let attempt = 0; attempt < 5; attempt++) {
    const res = await fetch(url, { headers: { 'User-Agent': 'weread-books/0.1 (personal reading site)' } });
    if (res.status === 429) {
      await sleep(5000 * (attempt + 1));
      continue;
    }
    const json: any = await res.json();
    const v = json.claims?.P625?.[0]?.mainsnak?.datavalue?.value;
    if (!v) throw new Error(`${q} 没有坐标（P625）`);
    return [Math.round(v.latitude * 1000) / 1000, Math.round(v.longitude * 1000) / 1000];
  }
  throw new Error(`${q} 请求被限流，稍后再试`);
}

const problems: string[] = [];
for (const f of readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
  const path = join(dir, f);
  const raw = readFileSync(path, 'utf8');
  const q = raw.match(/^wikidata: (Q\d+)$/m)?.[1];
  const lat = Number(raw.match(/^lat: (.+)$/m)?.[1]);
  const lng = Number(raw.match(/^lng: (.+)$/m)?.[1]);
  if (!q) {
    problems.push(`${f}: 缺少 wikidata`);
    continue;
  }
  try {
    const [wlat, wlng] = await coords(q);
    if (write) {
      writeFileSync(path, raw.replace(/^lat: .+$/m, `lat: ${wlat}`).replace(/^lng: .+$/m, `lng: ${wlng}`));
      console.log(`${f.padEnd(18)} ${q.padEnd(10)} ${wlat}, ${wlng}`);
    } else if (Math.abs(wlat - lat) > 0.2 || Math.abs(wlng - lng) > 0.2) {
      problems.push(`${f}: 文件 ${lat}, ${lng}，维基数据 ${q} 为 ${wlat}, ${wlng}`);
    }
  } catch (e) {
    problems.push(`${f}: ${(e as Error).message}`);
  }
  await sleep(800);
}

if (problems.length) {
  console.error(`坐标核对未通过：\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exit(1);
}
if (!write) console.log('坐标核对通过：所有地点与维基数据一致');
