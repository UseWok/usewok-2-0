import { z } from "zod";

// One article contract shared by the admin editor API and the external admin API (v1).
export const ArticleInput = z.object({
  id: z.string().uuid().optional(),
  slug: z.string().max(220).default(""),
  edition: z.enum(["blog", "advertise"]),
  scope: z.string().max(80).regex(/^[a-z0-9-]*$/).default("main"),
  title: z.string().max(300).default(""),
  excerpt: z.string().max(1000).default(""),
  body: z.string().max(600_000).default(""),
  category: z.string().max(80).default(""),
  author: z.string().max(120).default(""),
  cover: z.string().max(2000).default(""),
  thumb: z.string().max(2000).default(""),
  status: z.enum(["draft", "published", "scheduled"]),
  published_at: z.string().datetime({ offset: true }).nullable().default(null),
  seo_title: z.string().max(300).default(""),
  meta_description: z.string().max(400).default(""),
  canonical_url: z.string().max(2000).default(""),
  og_image: z.string().max(2000).default(""),
  sponsored: z.boolean().default(false),
});
export type ArticleInputT = z.infer<typeof ArticleInput>;
export const FIELDS = Object.keys(ArticleInput.shape).filter((k) => k !== "id");
