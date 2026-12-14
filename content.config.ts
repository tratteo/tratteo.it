import { defineCollection, defineContentConfig, z } from "@nuxt/content";
import { defineSitemapSchema } from "@nuxtjs/sitemap/content";

/* One schema, one collection per language. The prefix is the path the content
   is stored under and read from, so the English articles keep the URL they
   already had and the Italian ones live under /it. `translationKey` is the
   pair: slugs are free to differ per language, and the switcher, hreflang and
   the sitemap find the counterpart by key, never by guessing the path. */
const articleSchema = z.object({
    sitemap: defineSitemapSchema(),
    translationKey: z.string(),
    title: z.string(),
    headline: z.optional(z.string()),
    date: z.date(),
    description: z.string(),
    thumbnail: z.string(),
    tags: z.optional(z.array(z.string())),
    author: z.object({
        name: z.string(),
        avatar: z.string(),
        description: z.optional(z.string()),
        url: z.optional(z.string()),
    }),
    youtube_tutorial: z.optional(z.string()),
    github_repo: z.optional(z.string()),
    techstack: z.optional(z.array(z.string())),
});

export default defineContentConfig({
    collections: {
        articles_en: defineCollection({
            source: {
                include: "en/articles/**",
                prefix: "/articles",
            },
            type: "page",
            schema: articleSchema,
        }),
        articles_it: defineCollection({
            source: {
                include: "it/articles/**",
                prefix: "/it/articles",
            },
            type: "page",
            schema: articleSchema,
        }),
    },
});
