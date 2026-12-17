// 年份显示：-221 → 前221年，8 → 8年
export const formatYear = (y: number) => (y < 0 ? `前${-y}` : `${y}`) + '年';

export function formatRange(start: number, end?: number) {
  if (end === undefined || end === start) return formatYear(start);
  // 例：前221年—前207年
  return `${formatYear(start)}—${formatYear(end)}`;
}

export function formatLife(born?: number, died?: number, approx = false) {
  const a = approx ? '约' : '';
  const b = born === undefined ? '?' : a + formatYear(born);
  const d = died === undefined ? '?' : a + formatYear(died);
  return `${b}—${d}`;
}

export const levelLabel = { 1: '转折点', 2: '重要', 3: '一般' } as const;

export const formatSource = (s: { book: string; chapter?: string }) =>
  `《${s.book}${s.chapter ? '·' + s.chapter : ''}》`;
