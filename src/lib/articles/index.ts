import { CANADA_ARTICLES } from "./canada";
import { GERMANY_ARTICLES } from "./germany";
import type { Article } from "./types";
import { plainText } from "./text";
import { UK_ARTICLES } from "./uk";
import { US_ARTICLES } from "./us";

export type { Article, Cost, Faq, Section, Source, Step } from "./types";

/** Every route guide, grouped by country. */
export const ARTICLES: Article[] = [
  ...GERMANY_ARTICLES,
  ...CANADA_ARTICLES,
  ...UK_ARTICLES,
  ...US_ARTICLES,
];

const BY_SLUG = new Map(ARTICLES.map((article) => [article.slug, article]));

export function getArticle(slug: string): Article | undefined {
  return BY_SLUG.get(slug);
}

export function featuredArticles(): Article[] {
  return ARTICLES.filter((article) => article.featured);
}

export function relatedArticles(article: Article): Article[] {
  return article.related.map((slug) => BY_SLUG.get(slug)).filter((a): a is Article => Boolean(a));
}

export const articlePath = (slug: string) => `/ai/articles/${slug}`;

/** All the words a reader sees, for reading time. */
function words(article: Article): number {
  const text = [
    ...article.intro,
    ...article.steps.flatMap((step) => [step.title, step.text, ...(step.points ?? [])]),
    ...article.documents,
    ...article.sections.flatMap((section) => [...section.paragraphs, ...(section.points ?? [])]),
    ...article.faqs.flatMap((faq) => [faq.question, faq.answer]),
  ]
    .map(plainText)
    .join(" ");
  return text.split(/\s+/).filter(Boolean).length;
}

export function readingMinutes(article: Article): number {
  return Math.max(1, Math.round(words(article) / 220));
}

export function formatDate(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}
