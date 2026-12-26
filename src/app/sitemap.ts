import type { MetadataRoute } from "next";
import { articlePath, FEATURED_TAG, listGuides } from "@/lib/blog";
import { absoluteUrl } from "@/lib/seo";

/**
 * The sitemap: the public /ai pages. Everything outside /ai 308-redirects into
 * it (middleware.ts), so only /ai URLs are listed. Signed-in pages and the auth
 * screens are left out: a sitemap is a list of pages worth indexing, and a
 * sign-in wall is not one.
 */

const STATIC_PAGES: {
  path: string;
  priority: number;
  changeFrequency: MetadataRoute.Sitemap[number]["changeFrequency"];
}[] = [
  { path: "/ai", priority: 1, changeFrequency: "weekly" },
  { path: "/ai/how-it-works", priority: 0.8, changeFrequency: "monthly" },
  { path: "/ai/how-ranking-works", priority: 0.6, changeFrequency: "monthly" },
  { path: "/ai/pricing", priority: 0.8, changeFrequency: "monthly" },
  { path: "/ai/programs", priority: 0.8, changeFrequency: "daily" },
  { path: "/ai/articles", priority: 0.9, changeFrequency: "weekly" },
  { path: "/ai/changes", priority: 0.6, changeFrequency: "daily" },
  { path: "/ai/scams", priority: 0.6, changeFrequency: "weekly" },
  { path: "/ai/trust", priority: 0.5, changeFrequency: "monthly" },
  { path: "/ai/tools", priority: 0.8, changeFrequency: "monthly" },
  { path: "/ai/tools/eligibility", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/tools/crs", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/tools/uk-points", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/tools/opportunity-card", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/tools/grade-converter", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/tools/offer-checker", priority: 0.7, changeFrequency: "monthly" },
  { path: "/ai/contact", priority: 0.6, changeFrequency: "yearly" },
  { path: "/ai/privacy", priority: 0.3, changeFrequency: "yearly" },
  { path: "/ai/terms", priority: 0.3, changeFrequency: "yearly" },
  { path: "/ai/refund-policy", priority: 0.4, changeFrequency: "yearly" },
];

export const revalidate = 300;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();
  const pages: MetadataRoute.Sitemap = STATIC_PAGES.map((page) => ({
    url: absoluteUrl(page.path),
    lastModified: now,
    changeFrequency: page.changeFrequency,
    priority: page.priority,
  }));
  // Each guide carries its own last-updated date, so crawlers re-read it only when it changed.
  const guides: MetadataRoute.Sitemap = (await listGuides()).map((post) => ({
    url: absoluteUrl(articlePath(post.slug)),
    lastModified: post.published_at ? new Date(post.published_at) : now,
    changeFrequency: "monthly",
    priority: post.tags.some((tag) => tag.slug === FEATURED_TAG) ? 0.9 : 0.8,
  }));
  return [...pages, ...guides];
}
