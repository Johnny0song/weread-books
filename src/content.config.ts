import { defineCollection, reference } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// 年份一律用公元纪年的整数，公元前写负数（前 221 年 = -221），没有 0 年。
const year = z
  .number()
  .int()
  .refine((y) => y !== 0, '没有公元 0 年：公元前 1 年之后是公元 1 年');

// 出处只写到书名和篇名，可以查证；不编页码，不编原文引文。
const source = z.object({
  book: z.string().min(1),
  chapter: z.string().optional(),
});

const disputeFields = {
  disputed: z.boolean().default(false),
  disputeNote: z.string().optional(),
};

const requireNoteWhenDisputed = <T extends { disputed: boolean; disputeNote?: string }>(d: T) =>
  !d.disputed || (d.disputeNote?.trim().length ?? 0) > 0;
const disputeMessage = { message: 'disputed: true 时必须写 disputeNote，说明分歧在哪', path: ['disputeNote'] };

const periods = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/china-history/periods' }),
  schema: z.object({
    name: z.string(),
    start: year,
    end: year,
    order: z.number().int(),
    summary: z.string().min(1).max(60), // 首页一句话概括
    regimes: z.array(z.string()).default([]), // 同时期并存的其他政权
    ready: z.boolean().default(false), // 正文和事件、人物是否已写完
  }),
});

const events = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/china-history/events' }),
  schema: z
    .object({
      title: z.string(),
      year,
      endYear: year.optional(),
      period: reference('periods'),
      level: z.union([z.literal(1), z.literal(2), z.literal(3)]), // 1 转折点 / 2 重要 / 3 一般
      summary: z.string().min(1).max(80),
      people: z.array(reference('people')).default([]),
      sources: z.array(source).min(1, '每个事件至少要有一条出处'),
      ...disputeFields,
    })
    .refine(requireNoteWhenDisputed, disputeMessage)
    .refine((d) => d.endYear === undefined || d.endYear >= d.year, {
      message: 'endYear 不能早于 year',
      path: ['endYear'],
    }),
});

const people = defineCollection({
  loader: glob({ pattern: '*.md', base: './src/content/china-history/people' }),
  schema: z
    .object({
      name: z.string(),
      courtesy: z.string().optional(), // 字、号、谥号、庙号等
      born: year.optional(),
      died: year.optional(),
      approx: z.boolean().default(false), // 生卒年是约数
      period: reference('periods'),
      role: z.string(),
      summary: z.string().min(1).max(80),
      sources: z.array(source).min(1, '每个人物至少要有一条出处'),
      ...disputeFields,
    })
    .refine(requireNoteWhenDisputed, disputeMessage),
});

export const collections = { periods, events, people };
