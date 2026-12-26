/**
 * The guides, read from the backend blog (server-side only). Cached for five
 * minutes, so an edit in the blog admin shows up on the site within that time
 * with no deploy. If the API can't be reached (a build in CI, an outage) the
 * lists come back empty and a guide 404s rather than the page crashing.
 */

import { API_BASE_URL } from "@/lib/api";
import type { components } from "@/lib/ai/schema";

export type PostSummary = components["schemas"]["PostList"];
export type Post = components["schemas"]["PostDetail"];
export type Faq = components["schemas"]["PostFaq"];

export const REVALIDATE_SECONDS = 300;

/** Blog category slug → country code, for flags and grouping. */
export const CATEGORY_COUNTRY: Record<string, string> = {
  canada: "CA",
  germany: "DE",
  "united-kingdom": "GB",
  "united-states": "US",
};

export const FEATURED_TAG = "featured";
export const GUIDE_TAG = "route-guide";

export const articlePath = (slug: string) => `/ai/articles/${slug}`;

async function get<T>(path: string): Promise<T | null> {
  try {
    const response = await fetch(`${API_BASE_URL}/api/blog${path}`, {
      headers: { Accept: "application/json" },
      next: { revalidate: REVALIDATE_SECONDS, tags: ["blog"] },
    });
    if (!response.ok) return null;
    return (await response.json()) as T;
  } catch {
    return null;
  }
}

/** Every live guide, newest first. */
export async function listGuides(tag: string = GUIDE_TAG): Promise<PostSummary[]> {
  const page = await get<{ results: PostSummary[] }>(
    `/posts/?tag=${encodeURIComponent(tag)}&page_size=200`,
  );
  return page?.results ?? [];
}

export async function featuredGuides(): Promise<PostSummary[]> {
  return listGuides(FEATURED_TAG);
}

export async function getGuide(slug: string): Promise<Post | null> {
  return get<Post>(`/posts/${encodeURIComponent(slug)}/`);
}

/** The country a post is about, from its category; undefined for other posts. */
export function postCountry(post: Pick<PostSummary, "category">): string | undefined {
  const slug = (post.category as PostSummary["category"] | null)?.slug;
  return slug ? CATEGORY_COUNTRY[slug] : undefined;
}

/** "5 January 2026" */
export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** `[label](href)`: the one piece of markup an FAQ answer may carry. */
export const LINK_PATTERN = /\[([^\]]+)\]\(([^)\s]+)\)/g;

/** Text as a reader hears it: links reduced to their labels (for structured data). */
export function plainText(text: string): string {
  return text.replace(LINK_PATTERN, "$1");
}
