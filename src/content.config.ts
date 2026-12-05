import { defineCollection } from "astro:content";
import { z } from "astro/zod";
import { glob } from "astro/loaders";
import config from "@/config";
import { CATEGORY_ENUM } from "@/config/taxonomy";

export const BLOG_PATH = "src/content/posts";
export { CATEGORY_ENUM };

const posts = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: `./${BLOG_PATH}` }),
  schema: ({ image }) =>
    z
      .object({
        title: z.string().min(1),
        description: z.string().min(1),
        pubDatetime: z.coerce.date(),
        modDatetime: z.coerce.date().optional().nullable(),
        author: z.string().default(config.site.author),
        category: z.enum(CATEGORY_ENUM),
        tags: z.array(z.string()).default([]),
        series: z.string().optional(),
        seriesOrder: z.number().int().positive().optional(),
        cover: image().optional(),
        ogImage: image().or(z.string()).optional(),
        featured: z.boolean().default(false),
        draft: z.boolean().default(false),
        hideEditPost: z.boolean().optional(),
        hideToc: z.boolean().default(false),
        canonicalURL: z.string().optional(),
        timezone: z
          .string()
          .optional()
          .transform(tz => tz || undefined),
      })
      .refine(data => (data.series ? data.seriesOrder !== undefined : true), {
        message: "Posts with `series` must specify `seriesOrder`.",
      }),
});

const pages = defineCollection({
  loader: glob({ pattern: "**/[^_]*.{md,mdx}", base: "./src/content/pages" }),
  schema: z.object({
    title: z.string(),
    description: z.string().optional(),
    ogImage: z.string().optional(),
    canonicalURL: z.string().optional(),
  }),
});

export const collections = { posts, pages };
