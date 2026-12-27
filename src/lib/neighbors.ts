import type { CollectionEntry } from 'astro:content';

type Period = CollectionEntry<'periods'>;

/** 上一篇、下一篇。下一篇中间隔着没写的时期时，把名字带上，免得读者以为顺序乱了 */
export function neighbors(periods: Period[], i: number): { prev?: Period; next?: Period; skipped: string[] } {
  const prev = periods.slice(0, i).findLast((p) => p.data.ready);
  const next = periods.slice(i + 1).find((p) => p.data.ready);
  const skipped = next ? periods.slice(i + 1, periods.indexOf(next)).map((p) => p.data.name) : [];
  return { prev, next, skipped };
}
