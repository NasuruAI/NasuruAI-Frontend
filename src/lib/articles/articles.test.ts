import { describe, expect, it } from "vitest";
import { ARTICLES, featuredArticles, getArticle, readingMinutes, relatedArticles } from "./index";
import { COUNTRY_PHOTO } from "@/lib/ai/country-photos";
import { ARTICLE_PHOTO, articlePhoto } from "./photos";
import { linksIn } from "./text";
import type { Article } from "./types";

/**
 * Official sources only: government sites and the portals governments run.
 * A guide that cites anything else fails here, before it can ship.
 */
const OFFICIAL_HOSTS = [
  "www.gov.uk",
  "www.gesetze-im-internet.de",
  "www.make-it-in-germany.com",
  "anabin.kmk.org",
  "www.anerkennung-in-deutschland.de",
  "digital.diplo.de",
  "www.federalregister.gov",
  "travel.state.gov",
  "studyinthestates.dhs.gov",
  "www.fmjfee.com",
  "ng.usembassy.gov",
  "www.uscis.gov",
  "www.canada.ca",
  "ircc.canada.ca",
  "www.quebec.ca",
  "www.arbeitsagentur.de",
  "www.ihk-lehrstellenboerse.de",
  "www.pflegeausbildung.net",
  "zab.kmk.org",
  "www.goethe.de",
  "nigeria.diplo.de",
  "ceac.state.gov",
  "flag.dol.gov",
  "www.jobbank.gc.ca",
  "secure.cic.gc.ca",
];

/** Internal pages an inline link may point at, besides other guides. */
const INTERNAL_PAGES = ["/ai/tools/crs", "/ai/articles"];

/** Every piece of prose in a guide that can carry an inline action link. */
function prose(article: Article): string[] {
  return [
    article.alert?.text ?? "",
    ...article.intro,
    ...article.glance.map((g) => g.value),
    ...article.steps.flatMap((s) => [s.text, ...(s.points ?? [])]),
    ...article.documents,
    ...article.costs.map((c) => c.note ?? ""),
    article.costNote ?? "",
    ...article.sections.flatMap((s) => [...s.paragraphs, ...(s.points ?? [])]),
    ...article.faqs.map((f) => f.answer),
  ];
}

/** Routes the rules engine checks: each needs a guide. */
const ENGINE_ROUTES = [
  "gb-skilled-worker",
  "gb-student",
  "gb-graduate",
  "de-blue-card",
  "de-opportunity-card",
  "de-ausbildung",
  "us-f1",
  "us-h1b",
];

describe("route guides", () => {
  it("covers every route the engine checks, and no route twice", () => {
    const routes = ARTICLES.map((a) => a.route);
    expect(new Set(routes).size).toBe(routes.length);
    for (const route of ENGINE_ROUTES) expect(routes).toContain(route);
  });

  it("covers Canada's routes", () => {
    const canada = ARTICLES.filter((a) => a.country === "CA").map((a) => a.route);
    for (const route of [
      "ca-express-entry",
      "ca-fsw",
      "ca-cec",
      "ca-fst",
      "ca-pnp",
      "ca-study-permit",
      "ca-pgwp",
      "ca-work-permit",
      "ca-aip",
      "ca-community-pilots",
      "ca-spousal-sponsorship",
      "ca-quebec-skilled-worker",
    ]) {
      expect(canada).toContain(route);
    }
  });

  it("has unique, URL-safe slugs", () => {
    const slugs = ARTICLES.map((a) => a.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
    for (const slug of slugs) expect(slug).toMatch(/^[a-z0-9]+(-[a-z0-9]+)*$/);
  });

  it.each(ARTICLES.map((a) => [a.slug, a] as const))(
    "%s cites only official government sources over https",
    (_, article) => {
      expect(article.sources.length).toBeGreaterThanOrEqual(3);
      for (const source of article.sources) {
        const url = new URL(source.url);
        expect(url.protocol).toBe("https:");
        expect(OFFICIAL_HOSTS).toContain(url.host);
      }
    },
  );

  it.each(ARTICLES.map((a) => [a.slug, a] as const))(
    "%s has search-friendly metadata and a full procedure",
    (_, article) => {
      expect(article.title.length).toBeLessThanOrEqual(60);
      expect(article.description.length).toBeGreaterThanOrEqual(110);
      expect(article.description.length).toBeLessThanOrEqual(160);
      expect(article.steps.length).toBeGreaterThanOrEqual(4);
      expect(article.faqs.length).toBeGreaterThanOrEqual(3);
      expect(readingMinutes(article)).toBeGreaterThan(0);
    },
  );

  it.each(ARTICLES.map((a) => [a.slug, a] as const))(
    "%s links each action to an official page or another guide",
    (_, article) => {
      const links = prose(article).flatMap(linksIn);
      expect(links.length).toBeGreaterThanOrEqual(5);
      for (const { href } of links) {
        if (href.startsWith("/")) {
          const slug = href.replace(/^\/ai\/articles\//, "");
          if (!INTERNAL_PAGES.includes(href)) expect(getArticle(slug)).toBeDefined();
          continue;
        }
        const url = new URL(href);
        expect(url.protocol).toBe("https:");
        expect(OFFICIAL_HOSTS).toContain(url.host);
      }
    },
  );

  it("links related guides that exist, never itself", () => {
    for (const article of ARTICLES) {
      expect(relatedArticles(article)).toHaveLength(article.related.length);
      expect(article.related).not.toContain(article.slug);
    }
  });

  it("features a few guides for the home page", () => {
    expect(featuredArticles().length).toBeGreaterThanOrEqual(3);
    expect(getArticle("nope")).toBeUndefined();
  });
});

describe("article photos", () => {
  it("gives every guide its own photo, none repeated and none the country fallback", () => {
    const photos = ARTICLES.map((article) => articlePhoto(article));
    expect(new Set(photos).size).toBe(ARTICLES.length);
    for (const article of ARTICLES) {
      expect(ARTICLE_PHOTO[article.slug], article.slug).toBeDefined();
      expect(articlePhoto(article)).not.toBe(COUNTRY_PHOTO[article.country]);
    }
  });

  it("has no photo for a guide that doesn't exist", () => {
    const slugs = new Set(ARTICLES.map((article) => article.slug));
    expect(Object.keys(ARTICLE_PHOTO).filter((slug) => !slugs.has(slug))).toEqual([]);
  });
});
