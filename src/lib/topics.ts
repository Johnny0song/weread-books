// 站内专题。新增专题：在这里加一项，在 src/pages/<id>/ 下建页面，在 src/content/<id>/ 下放内容。
export const topics = {
  chinaHistory: {
    id: 'china-history',
    name: '中国历史脉络',
    href: '/china-history/',
    range: '先秦 — 1912',
    description: '从先秦到清亡，按时间轴读下去：每个时期的脉络、改变历史走向的事件和关键人物。由 AI 依据正史起草，附出处。',
  },
} as const;

export const chinaHistoryFooter =
  '内容由 AI 依据正史起草，每个事件和人物都附出处（书名·篇名），史料有分歧处标「存疑」。读到可疑之处，请以原书为准。';
