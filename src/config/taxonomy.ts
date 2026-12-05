export const CATEGORY_ENUM = [
  "algorithm",
  "data-structures",
  "tooling",
  "ios",
] as const;

export type CategorySlug = (typeof CATEGORY_ENUM)[number];

export interface CategoryMeta {
  slug: CategorySlug;
  label: string;
  description: string;
  badgeText: string;
  gradientClass: string;
  chipClass: string;
}

export const CATEGORIES: Record<CategorySlug, CategoryMeta> = {
  algorithm: {
    slug: "algorithm",
    label: "Algorithms",
    description: "算法思想与 LeetCode 专题（回溯、DP、贪心、搜索、排序）",
    badgeText: "ALGO",
    gradientClass:
      "bg-gradient-to-br from-indigo-500/20 via-blue-500/15 to-sky-500/25 text-indigo-700 dark:from-indigo-400/25 dark:via-blue-500/20 dark:to-sky-400/20 dark:text-indigo-200",
    chipClass:
      "bg-indigo-500/10 text-indigo-700 dark:bg-indigo-400/15 dark:text-indigo-300",
  },
  "data-structures": {
    slug: "data-structures",
    label: "Data Structures",
    description: "线性表、栈、字符串、二叉树等基础数据结构实战",
    badgeText: "DS",
    gradientClass:
      "bg-gradient-to-br from-teal-500/20 via-emerald-500/15 to-cyan-500/25 text-teal-700 dark:from-teal-400/25 dark:via-emerald-500/20 dark:to-cyan-400/20 dark:text-teal-200",
    chipClass:
      "bg-teal-500/10 text-teal-700 dark:bg-teal-400/15 dark:text-teal-300",
  },
  tooling: {
    slug: "tooling",
    label: "Tooling & Setup",
    description: "Git 原理笔记与开发环境搭建记录",
    badgeText: "TOOL",
    gradientClass:
      "bg-gradient-to-br from-amber-500/20 via-orange-500/15 to-yellow-500/25 text-amber-800 dark:from-amber-400/25 dark:via-orange-500/20 dark:to-yellow-400/20 dark:text-amber-200",
    chipClass:
      "bg-amber-500/10 text-amber-800 dark:bg-amber-400/15 dark:text-amber-300",
  },
  ios: {
    slug: "ios",
    label: "iOS & Apple",
    description: "Swift / Objective-C 与底层数据类型整理",
    badgeText: "iOS",
    gradientClass:
      "bg-gradient-to-br from-rose-500/20 via-fuchsia-500/15 to-purple-500/25 text-rose-700 dark:from-rose-400/25 dark:via-fuchsia-500/20 dark:to-purple-400/20 dark:text-rose-200",
    chipClass:
      "bg-rose-500/10 text-rose-700 dark:bg-rose-400/15 dark:text-rose-300",
  },
};

export interface SeriesMeta {
  description: string;
}

export const SERIES_META: Record<string, SeriesMeta> = {
  "Algorithm Notes": {
    description:
      "系统梳理高频算法思想与经典数据结构题解，涵盖字符串、数组、贪心、动态规划、二叉树、排序、搜索、回溯与栈。",
  },
};

export function getCategoryMeta(slug: CategorySlug): CategoryMeta {
  return CATEGORIES[slug];
}

export function getSeriesDescription(name: string): string {
  return SERIES_META[name]?.description ?? `${name} 系列文章合集。`;
}
